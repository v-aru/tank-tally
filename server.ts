import 'dotenv/config';
import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { execFile } from 'child_process';
import db from './db';
import { buildExport } from './exporters';
import { sendExportEmail } from './mailer';
import { Bill, ExportFormat } from './types';

const app = express();
const PORT = process.env.PORT || 3000;
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const CLIENT_DIST = path.join(__dirname, 'client', 'dist');

app.use(express.json({ limit: '15mb' }));
app.use(express.static(CLIENT_DIST));
app.use('/uploads', express.static(UPLOAD_DIR));

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Fetch EUR exchange rate for a given currency/date via frankfurter.app (free, no API key, ECB rates).
async function getEurRate(currency: string, date: string): Promise<number> {
  if (currency === 'EUR') return 1;

  const today = new Date().toISOString().slice(0, 10);
  const endpoint =
    date >= today
      ? `https://api.frankfurter.app/latest?from=${currency}&to=EUR`
      : `https://api.frankfurter.app/${date}?from=${currency}&to=EUR`;

  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`Exchange rate lookup failed (${res.status})`);
  const data = await res.json();
  const rate = data.rates && data.rates.EUR;
  if (!rate) throw new Error(`No EUR rate found for currency "${currency}"`);
  return rate;
}

app.get('/api/rate', async (req: Request, res: Response) => {
  const { currency, date } = req.query as { currency?: string; date?: string };
  if (!currency || !date) return res.status(400).json({ error: 'currency and date are required' });
  try {
    const rate = await getEurRate(currency.toUpperCase(), date);
    res.json({ rate });
  } catch (err) {
    res.status(502).json({ error: errorMessage(err) });
  }
});

// iPhone photos arrive as HEIC, which browsers (other than Safari) can't decode for
// preview/OCR. Convert via macOS's built-in `sips` tool, which uses the OS's full HEIC
// codec rather than the limited JS/WASM decoders OCR libs ship with.
app.post('/api/convert-image', upload.single('image'), (req: Request, res: Response) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const isHeic = /\.hei[cf]$/i.test(req.file.originalname) || /image\/hei[cf]/i.test(req.file.mimetype);
  if (!isHeic) return res.json({ path: `/uploads/${req.file.filename}` });

  const inputPath = path.join(UPLOAD_DIR, req.file.filename);
  const outputFilename = req.file.filename.replace(/\.[^.]+$/, '') + '.jpg';
  const outputPath = path.join(UPLOAD_DIR, outputFilename);

  execFile('sips', ['-s', 'format', 'jpeg', inputPath, '--out', outputPath], (err) => {
    fs.unlink(inputPath, () => {});
    if (err) return res.status(500).json({ error: `HEIC conversion failed: ${err.message}` });
    res.json({ path: `/uploads/${outputFilename}` });
  });
});

function isValidUploadPath(p: unknown): p is string {
  return typeof p === 'string' && /^\/uploads\/[A-Za-z0-9_.-]+$/.test(p) && fs.existsSync(path.join(__dirname, p));
}

app.post('/api/bills', upload.single('receipt'), async (req: Request, res: Response) => {
  try {
    const { date, station, litres, amount, currency, rateOverride, receiptPath } = req.body;
    if (!date || !litres || !amount || !currency) {
      return res.status(400).json({ error: 'date, litres, amount and currency are required' });
    }

    const currencyCode = currency.toUpperCase();
    const rate = rateOverride ? parseFloat(rateOverride) : await getEurRate(currencyCode, date);

    const amountNum = parseFloat(amount);
    const litresNum = parseFloat(litres);
    const amountEur = amountNum * rate;
    let receiptImage = req.file ? `/uploads/${req.file.filename}` : null;
    if (!receiptImage && receiptPath) {
      if (!isValidUploadPath(receiptPath)) return res.status(400).json({ error: 'Invalid receiptPath' });
      receiptImage = receiptPath;
    }

    const stmt = db.prepare(`
      INSERT INTO bills (date, station, litres, amount, currency, exchange_rate, amount_eur, receipt_image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(date, station || null, litresNum, amountNum, currencyCode, rate, amountEur, receiptImage);

    const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(bill);
  } catch (err) {
    res.status(500).json({ error: errorMessage(err) });
  }
});

app.get('/api/bills', (req: Request, res: Response) => {
  const { month } = req.query as { month?: string };
  if (month && !/^\d{4}-\d{2}$/.test(month)) {
    return res.status(400).json({ error: 'month must be in YYYY-MM format' });
  }

  const bills = month
    ? db.prepare("SELECT * FROM bills WHERE strftime('%Y-%m', date) = ? ORDER BY date DESC, id DESC").all(month)
    : db.prepare('SELECT * FROM bills ORDER BY date DESC, id DESC').all();
  res.json(bills);
});

app.put('/api/bills/:id', async (req: Request, res: Response) => {
  try {
    const existing = db.prepare('SELECT * FROM bills WHERE id = ?').get(req.params.id) as Bill | undefined;
    if (!existing) return res.status(404).json({ error: 'Not found' });

    const { date, station, litres, amount, currency, rateOverride } = req.body;
    if (!date || !litres || !amount || !currency) {
      return res.status(400).json({ error: 'date, litres, amount and currency are required' });
    }

    const currencyCode = currency.toUpperCase();
    let rate: number;
    if (rateOverride) {
      rate = parseFloat(rateOverride);
    } else if (currencyCode === existing.currency && date === existing.date) {
      rate = existing.exchange_rate;
    } else {
      rate = await getEurRate(currencyCode, date);
    }

    const amountNum = parseFloat(amount);
    const litresNum = parseFloat(litres);
    const amountEur = amountNum * rate;

    db.prepare(
      `
      UPDATE bills
      SET date = ?, station = ?, litres = ?, amount = ?, currency = ?, exchange_rate = ?, amount_eur = ?
      WHERE id = ?
    `
    ).run(date, station || null, litresNum, amountNum, currencyCode, rate, amountEur, req.params.id);

    const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(req.params.id);
    res.json(bill);
  } catch (err) {
    res.status(500).json({ error: errorMessage(err) });
  }
});

app.delete('/api/bills/:id', (req: Request, res: Response) => {
  const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(req.params.id) as Bill | undefined;
  if (!bill) return res.status(404).json({ error: 'Not found' });

  if (bill.receipt_image) {
    const filePath = path.join(__dirname, bill.receipt_image);
    fs.unlink(filePath, () => {});
  }
  db.prepare('DELETE FROM bills WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

app.get('/api/summary', (req: Request, res: Response) => {
  const rows = db
    .prepare(
      `
    SELECT
      strftime('%Y-%m', date) AS month,
      SUM(litres) AS total_litres,
      SUM(amount_eur) AS total_eur,
      COUNT(*) AS fill_ups
    FROM bills
    GROUP BY month
    ORDER BY month DESC
  `
    )
    .all();
  res.json(rows);
});

const EXPORT_FORMATS: ExportFormat[] = ['csv', 'xlsx', 'pdf'];

function parseExportParams(req: Request, res: Response): { month?: string; format: ExportFormat } | null {
  const { month, format } = req.query as { month?: string; format?: string };
  if (month && !/^\d{4}-\d{2}$/.test(month)) {
    res.status(400).json({ error: 'month must be in YYYY-MM format' });
    return null;
  }
  return { month, format: EXPORT_FORMATS.includes(format as ExportFormat) ? (format as ExportFormat) : 'xlsx' };
}

app.get('/api/export', async (req: Request, res: Response) => {
  const params = parseExportParams(req, res);
  if (!params) return;

  try {
    const { buffer, contentType, filename } = await buildExport(params.format, params.month);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: errorMessage(err) });
  }
});

app.post('/api/export/email', async (req: Request, res: Response) => {
  const params = parseExportParams(req, res);
  if (!params) return;

  try {
    const { buffer, contentType, filename } = await buildExport(params.format, params.month);
    await sendExportEmail({ buffer, contentType, filename });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: errorMessage(err) });
  }
});

// Client-side routes (e.g. /add, /month/2026-01) need index.html on a direct load/refresh.
app.get(/^(?!\/api|\/uploads).*/, (req: Request, res: Response) => {
  res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Tank Tally running at http://localhost:${PORT}`);
});

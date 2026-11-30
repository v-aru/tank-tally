const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const db = require('./db');

function monthLabel(ym) {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1).toLocaleString('en', { month: 'long', year: 'numeric' });
}

function getBills(month) {
  return month
    ? db.prepare("SELECT * FROM bills WHERE strftime('%Y-%m', date) = ? ORDER BY date ASC, id ASC").all(month)
    : db.prepare('SELECT * FROM bills ORDER BY date ASC, id ASC').all();
}

function getMonthlySummary() {
  return db
    .prepare(
      `
    SELECT strftime('%Y-%m', date) AS month, SUM(litres) AS total_litres, SUM(amount_eur) AS total_eur, COUNT(*) AS fill_ups
    FROM bills GROUP BY month ORDER BY month ASC
  `
    )
    .all();
}

function buildCsv(bills) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = ['Date', 'Station', 'Litres', 'Amount', 'Currency', 'Exchange rate (to EUR)', 'Amount (EUR)'];
  const lines = [header.join(',')];
  bills.forEach((b) => {
    lines.push(
      [b.date, b.station || '', b.litres, b.amount, b.currency, b.exchange_rate, b.amount_eur].map(esc).join(',')
    );
  });
  return Buffer.from(lines.join('\n'), 'utf8');
}

async function buildXlsx(bills, summary) {
  const workbook = new ExcelJS.Workbook();
  const billsSheet = workbook.addWorksheet('Bills');
  billsSheet.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Station', key: 'station', width: 26 },
    { header: 'Litres', key: 'litres', width: 10 },
    { header: 'Amount', key: 'amount', width: 10 },
    { header: 'Currency', key: 'currency', width: 10 },
    { header: 'Exchange rate (to EUR)', key: 'exchange_rate', width: 20 },
    { header: 'Amount (EUR)', key: 'amount_eur', width: 14 },
  ];
  billsSheet.getRow(1).font = { bold: true };
  bills.forEach((b) =>
    billsSheet.addRow({
      date: b.date,
      station: b.station || '',
      litres: b.litres,
      amount: b.amount,
      currency: b.currency,
      exchange_rate: b.exchange_rate,
      amount_eur: b.amount_eur,
    })
  );
  billsSheet.getColumn('litres').numFmt = '0.00';
  billsSheet.getColumn('amount').numFmt = '0.00';
  billsSheet.getColumn('exchange_rate').numFmt = '0.0000';
  billsSheet.getColumn('amount_eur').numFmt = '0.00';

  if (summary) {
    const summarySheet = workbook.addWorksheet('Monthly Summary');
    summarySheet.columns = [
      { header: 'Month', key: 'month', width: 12 },
      { header: 'Litres', key: 'total_litres', width: 10 },
      { header: 'Spent (EUR)', key: 'total_eur', width: 14 },
      { header: 'Fill-ups', key: 'fill_ups', width: 10 },
    ];
    summarySheet.getRow(1).font = { bold: true };
    summary.forEach((r) => summarySheet.addRow(r));
    summarySheet.getColumn('total_litres').numFmt = '0.00';
    summarySheet.getColumn('total_eur').numFmt = '0.00';
  }

  return workbook.xlsx.writeBuffer();
}

function buildPdf(bills, summary, title) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(16).text(title);
    doc.moveDown(0.5);

    const totalLitres = bills.reduce((s, b) => s + b.litres, 0);
    const totalEur = bills.reduce((s, b) => s + b.amount_eur, 0);
    doc
      .fontSize(11)
      .text(`Total litres: ${totalLitres.toFixed(2)} L    Total spent: €${totalEur.toFixed(2)}    Fill-ups: ${bills.length}`);
    doc.moveDown();

    const cols = [
      { key: 'date', label: 'Date', x: 40, width: 65 },
      { key: 'station', label: 'Station', x: 110, width: 150 },
      { key: 'litres', label: 'Litres', x: 265, width: 55 },
      { key: 'amount', label: 'Amount', x: 325, width: 90 },
      { key: 'eur', label: 'EUR', x: 420, width: 80 },
    ];

    function drawHeaderRow() {
      const y = doc.y;
      doc.font('Helvetica-Bold').fontSize(10);
      cols.forEach((c) => doc.text(c.label, c.x, y, { width: c.width }));
      doc.font('Helvetica');
      doc.moveDown(0.5);
    }

    drawHeaderRow();
    bills.forEach((b) => {
      if (doc.y > 760) {
        doc.addPage();
        drawHeaderRow();
      }
      const y = doc.y;
      doc.fontSize(9);
      doc.text(b.date, cols[0].x, y, { width: cols[0].width });
      doc.text(b.station || '-', cols[1].x, y, { width: cols[1].width });
      doc.text(b.litres.toFixed(2), cols[2].x, y, { width: cols[2].width });
      doc.text(`${b.amount.toFixed(2)} ${b.currency}`, cols[3].x, y, { width: cols[3].width });
      doc.text(`€${b.amount_eur.toFixed(2)}`, cols[4].x, y, { width: cols[4].width });
      doc.moveDown(0.4);
    });

    if (summary) {
      doc.addPage();
      doc.fontSize(14).text('Monthly Summary');
      doc.moveDown();

      const sumCols = [
        { key: 'month', label: 'Month', x: 40, width: 90 },
        { key: 'litres', label: 'Litres', x: 140, width: 80 },
        { key: 'eur', label: 'Spent (EUR)', x: 230, width: 100 },
        { key: 'fillups', label: 'Fill-ups', x: 340, width: 60 },
      ];
      const headerY = doc.y;
      doc.font('Helvetica-Bold').fontSize(10);
      sumCols.forEach((c) => doc.text(c.label, c.x, headerY, { width: c.width }));
      doc.font('Helvetica');
      doc.moveDown(0.5);

      summary.forEach((r) => {
        const y = doc.y;
        doc.fontSize(9);
        doc.text(monthLabel(r.month), sumCols[0].x, y, { width: sumCols[0].width });
        doc.text(r.total_litres.toFixed(2), sumCols[1].x, y, { width: sumCols[1].width });
        doc.text(`€${r.total_eur.toFixed(2)}`, sumCols[2].x, y, { width: sumCols[2].width });
        doc.text(String(r.fill_ups), sumCols[3].x, y, { width: sumCols[3].width });
        doc.moveDown(0.4);
      });
    }

    doc.end();
  });
}

async function buildExport(format, month) {
  const bills = getBills(month);
  const summary = month ? null : getMonthlySummary();
  const title = month ? `Tank Tally — ${monthLabel(month)}` : 'Tank Tally — Full Export';

  let buffer, contentType, ext;
  if (format === 'csv') {
    buffer = buildCsv(bills);
    contentType = 'text/csv';
    ext = 'csv';
  } else if (format === 'pdf') {
    buffer = await buildPdf(bills, summary, title);
    contentType = 'application/pdf';
    ext = 'pdf';
  } else {
    buffer = await buildXlsx(bills, summary);
    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    ext = 'xlsx';
  }

  const filename = month ? `tank-tally-${month}.${ext}` : `tank-tally-export.${ext}`;
  return { buffer, contentType, filename };
}

module.exports = { buildExport };

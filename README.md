# Tank Tally

A small local app for tracking petrol fill-ups: scan a receipt, auto-fill the amounts via OCR, and see spending summarized by month — always converted to EUR.

## Features

- **Add a bill** by uploading a receipt photo (including iPhone HEIC photos) — OCR (Tesseract.js, runs in the browser) tries to read the date, litres, amount and currency for you to confirm.
- **Automatic EUR conversion** using free ECB exchange rates ([frankfurter.app](https://frankfurter.app)), looked up for the bill's actual date. Already-EUR bills skip conversion; you can also override the rate manually.
- **Dashboard** with all-time totals, a pie chart of spend by month, and a monthly summary table — click a month to drill into its individual fill-ups.
- **Edit or delete** any bill inline from its month view.
- **Export** to Excel, CSV, or PDF — either download directly or email the file to yourself (requires one-time SMTP setup, see below).

## Running it

Requires Node.js 18+.

```bash
npm install
npm start
```

Then open `http://localhost:3000`.

## Setting up email export (optional)

Downloads work out of the box. To enable the "Email" button:

1. `cp .env.example .env`
2. Generate a Gmail **App Password**: Google Account → Security → 2-Step Verification → App passwords (requires 2FA on the account).
3. Edit `.env` and set `SMTP_USER` to your email and `SMTP_PASS` to the app password.
4. Restart the server.

`.env` is gitignored and never committed.

## Where your data lives

- Bills: `data/petrol.db` (SQLite)
- Receipt photos: `uploads/`

Both are local-only and gitignored — nothing leaves your machine except an export you explicitly email.

## Project structure

```
server.js        Express app + API routes
db.js            SQLite schema/connection
exporters.js     Builds CSV/Excel/PDF export buffers
mailer.js        Sends export emails via nodemailer
public/          Frontend (plain HTML/CSS/JS, no build step)
  index.html/app.js      Dashboard (totals, chart, monthly table)
  month.html/month.js    Per-month bill list with edit/delete
  add.html/add.js        Add-bill form with OCR
  export.js              Shared export controls (format/download/email)
```

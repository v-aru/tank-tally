const fileInput = document.getElementById('receipt-input');
const preview = document.getElementById('preview');
const ocrStatus = document.getElementById('ocr-status');
const form = document.getElementById('bill-form');
const currencySelect = document.getElementById('currency');
const customCurrencyGroup = document.getElementById('custom-currency-group');
const customCurrencyInput = document.getElementById('custom-currency');
const submitStatus = document.getElementById('submit-status');

let receiptFile = null;
let uploadedReceiptPath = null;

currencySelect.addEventListener('change', () => {
  customCurrencyGroup.style.display = currencySelect.value === 'OTHER' ? 'block' : 'none';
});

// Turns "12,34" or "1.234,56" or "1,234.56" into a plain float.
function normalizeNumber(raw) {
  let s = raw.trim();
  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (hasComma && hasDot) {
    // whichever separator appears last is the decimal separator
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (hasComma && !hasDot) {
    // comma as decimal separator only if followed by exactly 2 digits at the end
    s = /,\d{2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  }
  return parseFloat(s);
}

function toIsoDate(d, m, y) {
  if (y.length === 2) y = `20${y}`;
  const dd = d.padStart(2, '0');
  const mm = m.padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

function parseReceiptText(text) {
  const result = { date: null, litres: null, amount: null, currency: null };

  // Date: DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY, or YYYY-MM-DD
  const isoDateMatch = text.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  const euDateMatch = text.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})\b/);
  if (isoDateMatch) {
    const [, y, m, d] = isoDateMatch;
    result.date = toIsoDate(d, m, y);
  } else if (euDateMatch) {
    const [, d, m, y] = euDateMatch;
    result.date = toIsoDate(d, m, y);
  }

  // Litres: a number immediately followed by L / Ltr / Litre(s) / Liter(s)
  const litresMatch = text.match(/(\d{1,3}[.,]\d{1,3})\s*(?:l|ltr|litre?s?|liter?s?)\b/i);
  if (litresMatch) result.litres = normalizeNumber(litresMatch[1]);

  // Currency symbol / code hints
  if (/€/.test(text) || /\bEUR\b/i.test(text)) result.currency = 'EUR';
  else if (/\$/.test(text) || /\bUSD\b/i.test(text)) result.currency = 'USD';
  else if (/£/.test(text) || /\bGBP\b/i.test(text)) result.currency = 'GBP';
  else if (/\bCHF\b/i.test(text)) result.currency = 'CHF';

  // Amount: prefer a number near "total"/"amount"/"betrag"/"montant", else the largest money-like number
  const totalLineMatch = text.match(
    /(?:total|amount|sum|betrag|montant|montant total)\D{0,10}(\d{1,5}[.,]\d{2})/i
  );
  if (totalLineMatch) {
    result.amount = normalizeNumber(totalLineMatch[1]);
  } else {
    const moneyMatches = [...text.matchAll(/[€$£]?\s?(\d{1,5}[.,]\d{2})\s?[€$£]?/g)].map((m) =>
      normalizeNumber(m[1])
    );
    if (moneyMatches.length) result.amount = Math.max(...moneyMatches);
  }

  return result;
}

function isHeic(file) {
  return /image\/hei(c|f)/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

fileInput.addEventListener('change', async () => {
  let file = fileInput.files[0];
  if (!file) return;

  uploadedReceiptPath = null;

  if (isHeic(file)) {
    ocrStatus.textContent = 'Converting HEIC photo…';
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/convert-image', { method: 'POST', body: fd });
      if (!res.ok) throw new Error((await res.json()).error || 'conversion failed');
      const { path: convertedPath } = await res.json();
      uploadedReceiptPath = convertedPath;

      const jpegBlob = await fetch(convertedPath).then((r) => r.blob());
      file = new File([jpegBlob], file.name.replace(/\.hei[cf]$/i, '.jpg'), { type: 'image/jpeg' });
    } catch (err) {
      ocrStatus.textContent = `Could not convert HEIC photo (${err.message}). Please fill in the fields manually.`;
      return;
    }
  }

  receiptFile = file;
  preview.src = URL.createObjectURL(file);
  preview.style.display = 'block';

  ocrStatus.textContent = 'Reading receipt…';
  try {
    const { data } = await Tesseract.recognize(file, 'eng');
    const parsed = parseReceiptText(data.text);

    if (parsed.date) document.getElementById('date').value = parsed.date;
    if (parsed.litres) document.getElementById('litres').value = parsed.litres;
    if (parsed.amount) document.getElementById('amount').value = parsed.amount;
    if (parsed.currency) currencySelect.value = parsed.currency;

    ocrStatus.textContent = 'Done — please check the fields below before saving.';
  } catch (err) {
    ocrStatus.textContent = `OCR failed (${err.message}). Please fill in the fields manually.`;
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  submitStatus.textContent = 'Saving…';

  let currency = currencySelect.value;
  if (currency === 'OTHER') {
    currency = customCurrencyInput.value.trim().toUpperCase();
    if (currency.length !== 3) {
      submitStatus.textContent = 'Please enter a valid 3-letter currency code.';
      return;
    }
  }

  const fd = new FormData();
  fd.append('date', document.getElementById('date').value);
  fd.append('station', document.getElementById('station').value);
  fd.append('litres', document.getElementById('litres').value);
  fd.append('amount', document.getElementById('amount').value);
  fd.append('currency', currency);
  const rateOverride = document.getElementById('rate-override').value;
  if (rateOverride) fd.append('rateOverride', rateOverride);
  if (uploadedReceiptPath) {
    fd.append('receiptPath', uploadedReceiptPath);
  } else if (receiptFile) {
    fd.append('receipt', receiptFile);
  }

  try {
    const res = await fetch('/api/bills', { method: 'POST', body: fd });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save');
    }
    window.location.href = 'index.html';
  } catch (err) {
    submitStatus.textContent = `Error: ${err.message}. If this is an exchange-rate lookup failure, try setting the manual rate above.`;
  }
});

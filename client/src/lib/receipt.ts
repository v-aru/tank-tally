export interface ParsedReceipt {
  date: string | null;
  litres: number | null;
  amount: number | null;
  currency: string | null;
}

export function isHeic(file: File): boolean {
  return /image\/hei(c|f)/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

// Turns "12,34" or "1.234,56" or "1,234.56" into a plain float.
function normalizeNumber(raw: string): number {
  let s = raw.trim();
  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (hasComma && hasDot) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (hasComma && !hasDot) {
    s = /,\d{2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  }
  return parseFloat(s);
}

function toIsoDate(d: string, m: string, y: string): string {
  if (y.length === 2) y = `20${y}`;
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

// Heuristic parse of raw OCR text into candidate bill fields. Always shown to the
// user for confirmation before saving — receipts are too varied to trust blindly.
export function parseReceiptText(text: string): ParsedReceipt {
  const result: ParsedReceipt = { date: null, litres: null, amount: null, currency: null };

  const isoDateMatch = text.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  const euDateMatch = text.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})\b/);
  if (isoDateMatch) {
    const [, y, m, d] = isoDateMatch;
    result.date = toIsoDate(d, m, y);
  } else if (euDateMatch) {
    const [, d, m, y] = euDateMatch;
    result.date = toIsoDate(d, m, y);
  }

  const litresMatch = text.match(/(\d{1,3}[.,]\d{1,3})\s*(?:l|ltr|litre?s?|liter?s?)\b/i);
  if (litresMatch) result.litres = normalizeNumber(litresMatch[1]);

  if (/€/.test(text) || /\bEUR\b/i.test(text)) result.currency = 'EUR';
  else if (/\$/.test(text) || /\bUSD\b/i.test(text)) result.currency = 'USD';
  else if (/£/.test(text) || /\bGBP\b/i.test(text)) result.currency = 'GBP';
  else if (/\bCHF\b/i.test(text)) result.currency = 'CHF';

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

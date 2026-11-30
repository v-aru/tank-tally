const fmtEur = (n) => `€${n.toFixed(2)}`;
const fmtLitres = (n) => `${n.toFixed(2)} L`;
const monthLabel = (ym) => {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1).toLocaleString('en', { month: 'long', year: 'numeric' });
};
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CHART_COLORS = [
  '#4f8cff', '#ff6b6b', '#51cf66', '#ffd43b', '#cc5de8', '#22b8cf',
  '#ff922b', '#94d82d', '#f783ac', '#748ffc', '#63e6be', '#e599f7',
];

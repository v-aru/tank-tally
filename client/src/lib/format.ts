export const fmtEur = (n: number): string => `€${n.toFixed(2)}`;
export const fmtLitres = (n: number): string => `${n.toFixed(2)} L`;

export const monthLabel = (ym: string): string => {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1).toLocaleString('en', { month: 'long', year: 'numeric' });
};

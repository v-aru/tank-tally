import { useEffect, useMemo, useState } from 'react';
import { getBills } from '../lib/api';
import { Bill } from '../types';

export type RangeKey = 'W' | 'M' | '3M' | '12M' | 'Y' | 'ALL';

const RANGE_DAYS: Record<'W' | 'M' | '3M' | '12M', number> = {
  W: 7,
  M: 30,
  '3M': 90,
  '12M': 365,
};

function rangeStart(range: RangeKey, today: Date): string | null {
  if (range === 'ALL') return null;
  if (range === 'Y') return `${today.getFullYear()}-01-01`;
  const d = new Date(today);
  d.setDate(d.getDate() - RANGE_DAYS[range]);
  return d.toISOString().slice(0, 10);
}

export function monthLabelShort(ym: string): string {
  const [y, m] = ym.split('-');
  return new Date(Number(y), Number(m) - 1).toLocaleString('en', { month: 'short' });
}

export interface MonthBucket {
  month: string;
  total: number;
}

export function useAnalytics() {
  const [bills, setBills] = useState<Bill[] | null>(null);
  const [range, setRange] = useState<RangeKey>('12M');
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  useEffect(() => {
    getBills().then(setBills);
  }, []);

  const filtered = useMemo(() => {
    if (!bills) return [];
    const cutoff = rangeStart(range, new Date());
    return cutoff ? bills.filter((b) => b.date >= cutoff) : bills;
  }, [bills, range]);

  const monthBuckets: MonthBucket[] = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((b) => {
      const month = b.date.slice(0, 7);
      map.set(month, (map.get(month) ?? 0) + b.amount_eur);
    });
    return [...map.entries()]
      .map(([month, total]) => ({ month, total }))
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [filtered]);

  const totalEur = filtered.reduce((s, b) => s + b.amount_eur, 0);
  const totalLitres = filtered.reduce((s, b) => s + b.litres, 0);
  const average = monthBuckets.length ? monthBuckets.reduce((s, m) => s + m.total, 0) / monthBuckets.length : 0;
  const maxMonth = monthBuckets.reduce<MonthBucket | null>(
    (max, m) => (!max || m.total > max.total ? m : max),
    null
  );

  const effectiveSelectedMonth =
    selectedMonth && monthBuckets.some((m) => m.month === selectedMonth) ? selectedMonth : monthBuckets[0]?.month ?? null;

  const billsForSelectedMonth = (bills ?? []).filter((b) => b.date.slice(0, 7) === effectiveSelectedMonth);

  const dateRangeLabel = monthBuckets.length
    ? `${monthLabelShort(monthBuckets[0].month)} ${monthBuckets[0].month.slice(0, 4)} – ${monthLabelShort(
        monthBuckets[monthBuckets.length - 1].month
      )} ${monthBuckets[monthBuckets.length - 1].month.slice(0, 4)}`
    : '';

  return {
    loading: bills === null,
    range,
    setRange,
    monthBuckets,
    totalEur,
    totalLitres,
    fillUps: filtered.length,
    average,
    maxMonth,
    selectedMonth: effectiveSelectedMonth,
    setSelectedMonth,
    billsForSelectedMonth,
    dateRangeLabel,
  };
}

import { MonthBucket, monthLabelShort } from '../hooks/useAnalytics';
import { fmtEur } from '../lib/format';

interface FuelAnalyticsChartProps {
  totalEur: number;
  dateRangeLabel: string;
  monthBuckets: MonthBucket[];
  average: number;
  maxMonth: MonthBucket | null;
}

export default function FuelAnalyticsChart({
  totalEur,
  dateRangeLabel,
  monthBuckets,
  average,
  maxMonth,
}: FuelAnalyticsChartProps) {
  const maxVal = Math.max(...monthBuckets.map((b) => b.total), 1);
  const avgPct = Math.min((average / maxVal) * 100, 100);

  return (
    <div className="analytics-panel">
      <div className="analytics-range-label">{dateRangeLabel}</div>
      <div className="analytics-total">{fmtEur(totalEur)}</div>

      <div className="analytics-bars">
        {average > 0 && (
          <div className="analytics-avg-line" style={{ bottom: `${avgPct}%` }}>
            <span className="analytics-avg-label">{fmtEur(average)}</span>
          </div>
        )}
        {monthBuckets.map((b) => (
          <div key={b.month} className="analytics-bar-col">
            <div
              className={`analytics-bar${maxMonth && b.month === maxMonth.month ? ' peak' : ''}`}
              style={{ height: `${(b.total / maxVal) * 100}%` }}
            />
            <span className="analytics-bar-label">{monthLabelShort(b.month)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

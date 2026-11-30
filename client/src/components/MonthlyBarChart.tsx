import { useNavigate } from 'react-router-dom';
import { fmtEur, monthLabel } from '../lib/format';
import { MonthlySummary } from '../types';

interface MonthlyBarChartProps {
  summary: MonthlySummary[];
}

export default function MonthlyBarChart({ summary }: MonthlyBarChartProps) {
  const navigate = useNavigate();
  const maxEur = Math.max(...summary.map((r) => r.total_eur));

  return (
    <div className="card bar-chart">
      {summary.map((r) => (
        <div key={r.month} className="bar-chart-row" onClick={() => navigate(`/month/${r.month}`)}>
          <span className="bar-chart-label">{monthLabel(r.month)}</span>
          <div className="bar-chart-track">
            <div className="bar-chart-fill" style={{ width: `${(r.total_eur / maxEur) * 100}%` }} />
          </div>
          <span className="bar-chart-value">{fmtEur(r.total_eur)}</span>
        </div>
      ))}
    </div>
  );
}

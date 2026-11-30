import { useNavigate } from 'react-router-dom';
import { fmtEur, fmtLitres, monthLabel } from '../lib/format';
import { MonthlySummary } from '../types';

interface MonthCardProps {
  summary: MonthlySummary;
  maxEur: number;
}

export default function MonthCard({ summary, maxEur }: MonthCardProps) {
  const navigate = useNavigate();

  return (
    <div className="month-card" onClick={() => navigate(`/month/${summary.month}`)}>
      <div className="month-card-header">{monthLabel(summary.month)}</div>
      <div className="month-card-stats">
        <div>
          <span className="stat-label">Litres</span>
          <span className="stat-value">{fmtLitres(summary.total_litres)}</span>
        </div>
        <div>
          <span className="stat-label">Spent</span>
          <span className="stat-value">{fmtEur(summary.total_eur)}</span>
        </div>
        <div>
          <span className="stat-label">Fill-ups</span>
          <span className="stat-value">{summary.fill_ups}</span>
        </div>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${(summary.total_eur / maxEur) * 100}%` }} />
      </div>
    </div>
  );
}

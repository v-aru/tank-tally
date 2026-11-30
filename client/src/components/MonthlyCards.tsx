import { MonthlySummary } from '../types';
import MonthCard from './MonthCard';

interface MonthlyCardsProps {
  summary: MonthlySummary[];
}

export default function MonthlyCards({ summary }: MonthlyCardsProps) {
  const maxEur = Math.max(...summary.map((r) => r.total_eur));

  return (
    <div className="month-cards">
      {summary.map((r) => (
        <MonthCard key={r.month} summary={r} maxEur={maxEur} />
      ))}
    </div>
  );
}

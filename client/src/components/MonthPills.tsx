import { monthLabelShort } from '../hooks/useAnalytics';

interface MonthPillsProps {
  months: string[];
  selected: string | null;
  onSelect: (month: string) => void;
}

export default function MonthPills({ months, selected, onSelect }: MonthPillsProps) {
  return (
    <div className="month-pills">
      {months.map((m) => (
        <button key={m} type="button" className={m === selected ? 'active' : ''} onClick={() => onSelect(m)}>
          {monthLabelShort(m)}
        </button>
      ))}
    </div>
  );
}

import { RangeKey } from '../hooks/useAnalytics';

const RANGES: { key: RangeKey; label: string }[] = [
  { key: 'W', label: 'W' },
  { key: 'M', label: 'M' },
  { key: '3M', label: '3M' },
  { key: '12M', label: '12M' },
  { key: 'Y', label: 'Y' },
  { key: 'ALL', label: 'All' },
];

interface TimeRangeTabsProps {
  value: RangeKey;
  onChange: (r: RangeKey) => void;
}

export default function TimeRangeTabs({ value, onChange }: TimeRangeTabsProps) {
  return (
    <div className="range-tabs">
      {RANGES.map((r) => (
        <button key={r.key} type="button" className={r.key === value ? 'active' : ''} onClick={() => onChange(r.key)}>
          {r.label}
        </button>
      ))}
    </div>
  );
}

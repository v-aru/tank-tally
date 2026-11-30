import { fmtEur } from '../lib/format';
import { Bill } from '../types';

const AVATAR_COLORS = ['#f5a524', '#60a5fa', '#8b919c'];

function stationColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

interface BillListItemProps {
  bill: Bill;
}

export default function BillListItem({ bill }: BillListItemProps) {
  const station = bill.station || 'Unknown';
  const rate = bill.litres > 0 ? bill.amount / bill.litres : 0;

  return (
    <div className="bill-list-item">
      <div className="bill-list-avatar" style={{ background: stationColor(station) }}>
        {station.charAt(0).toUpperCase()}
      </div>
      <div className="bill-list-main">
        <span className="bill-list-station">{station}</span>
        <span className="bill-list-sub">
          {bill.litres.toFixed(2)} L · {rate.toFixed(3)} {bill.currency}/L
        </span>
      </div>
      <div className="bill-list-amounts">
        <span className="bill-list-amount">{fmtEur(bill.amount_eur)}</span>
        <span className="bill-list-date">{bill.date}</span>
      </div>
    </div>
  );
}

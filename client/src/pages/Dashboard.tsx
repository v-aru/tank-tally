import { Link } from 'react-router-dom';
import { useAnalytics } from '../hooks/useAnalytics';
import { fmtLitres } from '../lib/format';
import TimeRangeTabs from '../components/TimeRangeTabs';
import FuelAnalyticsChart from '../components/FuelAnalyticsChart';
import MonthPills from '../components/MonthPills';
import BillListItem from '../components/BillListItem';
import TotalsCards from '../components/TotalsCards';

export default function Dashboard() {
  const {
    loading,
    range,
    setRange,
    monthBuckets,
    totalEur,
    totalLitres,
    fillUps,
    average,
    maxMonth,
    selectedMonth,
    setSelectedMonth,
    billsForSelectedMonth,
    dateRangeLabel,
  } = useAnalytics();

  if (loading) return null;

  if (monthBuckets.length === 0) {
    return (
      <main>
        <p className="empty">
          No bills yet. <a href="/add">Add your first one</a>.
        </p>
      </main>
    );
  }

  return (
    <main>
      <TimeRangeTabs value={range} onChange={setRange} />

      <FuelAnalyticsChart
        totalEur={totalEur}
        dateRangeLabel={dateRangeLabel}
        monthBuckets={monthBuckets}
        average={average}
        maxMonth={maxMonth}
      />

      <TotalsCards items={[{ label: 'Litres', value: fmtLitres(totalLitres) }, { label: 'Fill-ups', value: fillUps }]} />

      <h2>By month</h2>
      <MonthPills months={monthBuckets.map((b) => b.month)} selected={selectedMonth} onSelect={setSelectedMonth} />

      <div className="bill-list">
        {billsForSelectedMonth.map((b) => (
          <BillListItem key={b.id} bill={b} />
        ))}
      </div>

      {selectedMonth && (
        <Link to={`/month/${selectedMonth}`} className="manage-link">
          Manage this month &rarr;
        </Link>
      )}
    </main>
  );
}

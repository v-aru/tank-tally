import { useSummary } from '../hooks/useSummary';
import { fmtEur, fmtLitres } from '../lib/format';
import MonthlyBarChart from '../components/MonthlyBarChart';
import TotalsCards from '../components/TotalsCards';
import MonthlyCards from '../components/MonthlyCards';

export default function Dashboard() {
  const summary = useSummary();

  if (!summary) return null;

  if (summary.length === 0) {
    return (
      <main>
        <p className="empty">
          No bills yet. <a href="/add">Add your first one</a>.
        </p>
      </main>
    );
  }

  const totalLitres = summary.reduce((s, r) => s + r.total_litres, 0);
  const totalEur = summary.reduce((s, r) => s + r.total_eur, 0);
  const totalFillUps = summary.reduce((s, r) => s + r.fill_ups, 0);

  return (
    <main>
      <TotalsCards
        items={[
          { label: 'Total litres (all time)', value: fmtLitres(totalLitres) },
          { label: 'Total spent (all time)', value: fmtEur(totalEur) },
          { label: 'Fill-ups logged', value: totalFillUps },
        ]}
      />

      <MonthlyBarChart summary={summary} />

      <h2>By month</h2>
      <p className="hint" style={{ marginTop: -8, marginBottom: 12 }}>
        Click a month to see its individual fill-ups.
      </p>
      <MonthlyCards summary={summary} />
    </main>
  );
}

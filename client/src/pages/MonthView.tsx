import { Link, useParams } from 'react-router-dom';
import { useMonthBills } from '../hooks/useMonthBills';
import { useBillEditor } from '../hooks/useBillEditor';
import { fmtEur, fmtLitres, monthLabel } from '../lib/format';
import TotalsCards from '../components/TotalsCards';
import BillsCards from '../components/BillsCards';

export default function MonthView() {
  const { month } = useParams<{ month: string }>();
  const { bills, reload, remove } = useMonthBills(month);
  const { editingId, draft, setDraft, startEdit, cancelEdit, save } = useBillEditor(reload);

  if (!month || !bills) return null;

  const totalLitres = bills.reduce((s, b) => s + b.litres, 0);
  const totalEur = bills.reduce((s, b) => s + b.amount_eur, 0);

  return (
    <main>
      <Link to="/" className="back-link">
        &larr; Back to dashboard
      </Link>
      <h2>{monthLabel(month)}</h2>

      <TotalsCards
        items={[
          { label: 'Litres this month', value: fmtLitres(totalLitres) },
          { label: 'Spent this month', value: fmtEur(totalEur) },
          { label: 'Fill-ups', value: bills.length },
        ]}
      />

      <BillsCards
        bills={bills}
        editingId={editingId}
        draft={draft}
        onChangeDraft={setDraft}
        onEdit={startEdit}
        onSave={save}
        onCancel={cancelEdit}
        onDelete={remove}
      />
    </main>
  );
}

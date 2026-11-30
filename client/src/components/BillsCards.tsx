import { BillDraft } from '../lib/api';
import { Bill } from '../types';
import BillCard from './BillCard';

interface BillsCardsProps {
  bills: Bill[];
  editingId: number | null;
  draft: BillDraft | null;
  onChangeDraft: (draft: BillDraft) => void;
  onEdit: (bill: Bill) => void;
  onSave: (id: number) => void;
  onCancel: () => void;
  onDelete: (id: number) => void;
}

export default function BillsCards({
  bills,
  editingId,
  draft,
  onChangeDraft,
  onEdit,
  onSave,
  onCancel,
  onDelete,
}: BillsCardsProps) {
  if (bills.length === 0) {
    return <p className="empty">No bills this month.</p>;
  }

  return (
    <div className="bill-cards">
      {bills.map((b) => (
        <BillCard
          key={b.id}
          bill={b}
          isEditing={editingId === b.id}
          draft={editingId === b.id ? draft : null}
          onChangeDraft={onChangeDraft}
          onEdit={() => onEdit(b)}
          onSave={() => onSave(b.id)}
          onCancel={onCancel}
          onDelete={() => onDelete(b.id)}
        />
      ))}
    </div>
  );
}

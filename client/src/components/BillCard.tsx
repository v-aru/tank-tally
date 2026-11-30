import { BillDraft } from '../lib/api';
import { fmtEur, fmtLitres } from '../lib/format';
import { Bill } from '../types';

interface BillCardProps {
  bill: Bill;
  isEditing: boolean;
  draft: BillDraft | null;
  onChangeDraft: (draft: BillDraft) => void;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
}

export default function BillCard({
  bill,
  isEditing,
  draft,
  onChangeDraft,
  onEdit,
  onSave,
  onCancel,
  onDelete,
}: BillCardProps) {
  const receiptLink = bill.receipt_image ? (
    <a className="receipt-link" href={bill.receipt_image} target="_blank" rel="noreferrer">
      View receipt
    </a>
  ) : (
    <span className="hint">No receipt</span>
  );

  if (isEditing && draft) {
    return (
      <div className="bill-card">
        <div className="bill-card-edit-row">
          <input type="date" value={draft.date} onChange={(e) => onChangeDraft({ ...draft, date: e.target.value })} />
          <input
            type="text"
            placeholder="Station"
            value={draft.station}
            onChange={(e) => onChangeDraft({ ...draft, station: e.target.value })}
          />
        </div>
        <div className="bill-card-edit-row">
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Litres"
            value={draft.litres}
            onChange={(e) => onChangeDraft({ ...draft, litres: e.target.value })}
          />
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount"
            value={draft.amount}
            onChange={(e) => onChangeDraft({ ...draft, amount: e.target.value })}
          />
          <input
            type="text"
            maxLength={3}
            placeholder="Currency"
            value={draft.currency}
            onChange={(e) => onChangeDraft({ ...draft, currency: e.target.value })}
          />
        </div>
        <div className="bill-card-footer">
          <span className="hint">EUR: {fmtEur(bill.amount_eur)}</span>
          <div className="bill-card-actions">
            <button className="btn" onClick={onSave}>
              Save
            </button>
            <button className="btn secondary" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bill-card">
      <div className="bill-card-header">
        <span className="bill-card-date">{bill.date}</span>
        <span className="bill-card-station">{bill.station || '—'}</span>
      </div>
      <div className="bill-card-stats">
        <div>
          <span className="stat-label">Litres</span>
          <span className="stat-value">{fmtLitres(bill.litres)}</span>
        </div>
        <div>
          <span className="stat-label">Amount</span>
          <span className="stat-value">
            {bill.amount.toFixed(2)} {bill.currency}
          </span>
        </div>
        <div>
          <span className="stat-label">EUR</span>
          <span className="stat-value">{fmtEur(bill.amount_eur)}</span>
        </div>
      </div>
      <div className="bill-card-footer">
        {receiptLink}
        <div className="bill-card-actions">
          <button className="btn secondary" onClick={onEdit}>
            Edit
          </button>
          <button className="btn danger" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

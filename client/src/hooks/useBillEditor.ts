import { useState } from 'react';
import { BillDraft, updateBill } from '../lib/api';
import { Bill } from '../types';

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function useBillEditor(onSaved: () => void) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<BillDraft | null>(null);

  const startEdit = (b: Bill) => {
    setEditingId(b.id);
    setDraft({ date: b.date, station: b.station || '', litres: b.litres, amount: b.amount, currency: b.currency });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft(null);
  };

  const save = async (id: number) => {
    if (!draft) return;
    try {
      await updateBill(id, draft);
      setEditingId(null);
      setDraft(null);
      onSaved();
    } catch (err) {
      alert(`Error saving: ${errorMessage(err)}`);
    }
  };

  return { editingId, draft, setDraft, startEdit, cancelEdit, save };
}

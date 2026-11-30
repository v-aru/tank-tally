import { Bill, MonthlySummary } from '../types';

export interface BillDraft {
  date: string;
  station: string;
  litres: string | number;
  amount: string | number;
  currency: string;
}

async function asJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const getBills = (month?: string): Promise<Bill[]> =>
  fetch(`/api/bills${month ? `?month=${month}` : ''}`).then((r) => asJson<Bill[]>(r));

export const getSummary = (): Promise<MonthlySummary[]> => fetch('/api/summary').then((r) => asJson<MonthlySummary[]>(r));

export const createBill = (formData: FormData): Promise<Bill> =>
  fetch('/api/bills', { method: 'POST', body: formData }).then((r) => asJson<Bill>(r));

export const updateBill = (id: number, payload: BillDraft): Promise<Bill> =>
  fetch(`/api/bills/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then((r) => asJson<Bill>(r));

export const deleteBill = (id: number): Promise<Response> => fetch(`/api/bills/${id}`, { method: 'DELETE' });

export const convertImage = (file: File): Promise<{ path: string }> => {
  const fd = new FormData();
  fd.append('image', file);
  return fetch('/api/convert-image', { method: 'POST', body: fd }).then((r) => asJson<{ path: string }>(r));
};

export const emailExport = (query: string): Promise<{ ok: true }> =>
  fetch(`/api/export/email?${query}`, { method: 'POST' }).then((r) => asJson<{ ok: true }>(r));

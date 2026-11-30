export interface Bill {
  id: number;
  date: string;
  station: string | null;
  litres: number;
  amount: number;
  currency: string;
  exchange_rate: number;
  amount_eur: number;
  receipt_image: string | null;
  created_at: string;
}

export interface MonthlySummary {
  month: string;
  total_litres: number;
  total_eur: number;
  fill_ups: number;
}

export type ExportFormat = 'csv' | 'xlsx' | 'pdf';

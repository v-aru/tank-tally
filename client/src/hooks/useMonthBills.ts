import { useEffect, useState } from 'react';
import { deleteBill, getBills } from '../lib/api';
import { Bill } from '../types';

export function useMonthBills(month?: string) {
  const [bills, setBills] = useState<Bill[] | null>(null);

  const load = () => getBills(month).then(setBills);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const remove = async (id: number) => {
    await deleteBill(id);
    load();
  };

  return { bills, reload: load, remove };
}

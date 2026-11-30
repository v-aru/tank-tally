import { useEffect, useState } from 'react';
import { getSummary } from '../lib/api';
import { MonthlySummary } from '../types';

export function useSummary() {
  const [summary, setSummary] = useState<MonthlySummary[] | null>(null);

  useEffect(() => {
    getSummary().then(setSummary);
  }, []);

  return summary;
}

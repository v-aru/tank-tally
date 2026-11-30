import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBill } from '../lib/api';
import { ParsedReceipt } from '../lib/receipt';

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function useBillForm(appendReceipt: (fd: FormData) => void) {
  const navigate = useNavigate();

  const [date, setDate] = useState('');
  const [station, setStation] = useState('');
  const [litres, setLitres] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('EUR');
  const [customCurrency, setCustomCurrency] = useState('');
  const [rateOverride, setRateOverride] = useState('');
  const [submitStatus, setSubmitStatus] = useState('');

  const applyParsed = (parsed: ParsedReceipt) => {
    if (parsed.date) setDate(parsed.date);
    if (parsed.litres !== null) setLitres(String(parsed.litres));
    if (parsed.amount !== null) setAmount(String(parsed.amount));
    if (parsed.currency) setCurrency(parsed.currency);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus('Saving…');

    let currencyCode = currency;
    if (currency === 'OTHER') {
      currencyCode = customCurrency.trim().toUpperCase();
      if (currencyCode.length !== 3) {
        setSubmitStatus('Please enter a valid 3-letter currency code.');
        return;
      }
    }

    const fd = new FormData();
    fd.append('date', date);
    fd.append('station', station);
    fd.append('litres', litres);
    fd.append('amount', amount);
    fd.append('currency', currencyCode);
    if (rateOverride) fd.append('rateOverride', rateOverride);
    appendReceipt(fd);

    try {
      await createBill(fd);
      navigate('/');
    } catch (err) {
      setSubmitStatus(
        `Error: ${errorMessage(err)}. If this is an exchange-rate lookup failure, try setting the manual rate above.`
      );
    }
  };

  return {
    fields: { date, station, litres, amount, currency, customCurrency, rateOverride },
    setters: { setDate, setStation, setLitres, setAmount, setCurrency, setCustomCurrency, setRateOverride },
    submitStatus,
    applyParsed,
    handleSubmit,
  };
}

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'INR'];

interface BillFormFieldsProps {
  fields: {
    date: string;
    station: string;
    litres: string;
    amount: string;
    currency: string;
    customCurrency: string;
    rateOverride: string;
  };
  setters: {
    setDate: (v: string) => void;
    setStation: (v: string) => void;
    setLitres: (v: string) => void;
    setAmount: (v: string) => void;
    setCurrency: (v: string) => void;
    setCustomCurrency: (v: string) => void;
    setRateOverride: (v: string) => void;
  };
}

export default function BillFormFields({ fields, setters }: BillFormFieldsProps) {
  const { date, station, litres, amount, currency, customCurrency, rateOverride } = fields;
  const { setDate, setStation, setLitres, setAmount, setCurrency, setCustomCurrency, setRateOverride } = setters;

  return (
    <>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input type="date" id="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="form-group">
          <label htmlFor="station">Station (optional)</label>
          <input
            type="text"
            id="station"
            placeholder="e.g. Shell"
            value={station}
            onChange={(e) => setStation(e.target.value)}
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="litres">Litres</label>
          <input
            type="number"
            id="litres"
            step="0.01"
            min="0"
            required
            value={litres}
            onChange={(e) => setLitres(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="amount">Amount paid</label>
          <input
            type="number"
            id="amount"
            step="0.01"
            min="0"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="currency">Currency</label>
          <select id="currency" autoComplete="off" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="OTHER">Other…</option>
          </select>
        </div>
      </div>
      {currency === 'OTHER' && (
        <div className="form-group">
          <label htmlFor="custom-currency">Currency code (ISO, e.g. AED)</label>
          <input
            type="text"
            id="custom-currency"
            maxLength={3}
            placeholder="AED"
            value={customCurrency}
            onChange={(e) => setCustomCurrency(e.target.value)}
          />
        </div>
      )}
      <div className="form-group">
        <label htmlFor="rate-override">Manual exchange rate to EUR (optional)</label>
        <input
          type="number"
          id="rate-override"
          step="0.0001"
          placeholder="Leave blank to auto-fetch"
          value={rateOverride}
          onChange={(e) => setRateOverride(e.target.value)}
        />
        <div className="hint">
          We auto-fetch the ECB rate for the bill's date. Only set this if that lookup fails or you want to
          override it.
        </div>
      </div>
    </>
  );
}

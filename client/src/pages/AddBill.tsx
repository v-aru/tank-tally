import { useEffect } from 'react';
import { useReceiptScan } from '../hooks/useReceiptScan';
import { useBillForm } from '../hooks/useBillForm';
import ReceiptUploader from '../components/ReceiptUploader';
import BillFormFields from '../components/BillFormFields';

export default function AddBill() {
  const { previewUrl, ocrStatus, parsed, handleFileChange, appendToFormData } = useReceiptScan();
  const { fields, setters, submitStatus, applyParsed, handleSubmit } = useBillForm(appendToFormData);

  useEffect(() => {
    if (parsed) applyParsed(parsed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsed]);

  return (
    <main>
      <div className="card form-card">
        <ReceiptUploader previewUrl={previewUrl} ocrStatus={ocrStatus} onFileChange={handleFileChange} />

        <form onSubmit={handleSubmit}>
          <BillFormFields fields={fields} setters={setters} />
          <div className="form-group">{submitStatus}</div>
          <button type="submit" className="btn">
            Save bill
          </button>
        </form>
      </div>
    </main>
  );
}

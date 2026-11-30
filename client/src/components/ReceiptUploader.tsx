import { ChangeEvent } from 'react';

interface ReceiptUploaderProps {
  previewUrl: string | null;
  ocrStatus: string;
  onFileChange: (file: File | undefined) => void;
}

export default function ReceiptUploader({ previewUrl, ocrStatus, onFileChange }: ReceiptUploaderProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => onFileChange(e.target.files?.[0]);

  return (
    <div className="form-group">
      <label htmlFor="receipt-input">Scan receipt (optional)</label>
      <input
        type="file"
        id="receipt-input"
        accept="image/*,.heic,.heif"
        capture="environment"
        onChange={handleChange}
      />
      <div className="hint">
        Upload a photo of the receipt — we'll try to read the date, litres, amount and currency automatically.
        Always double-check before saving.
      </div>
      <div className="ocr-status">{ocrStatus}</div>
      {previewUrl && <img className="preview" src={previewUrl} alt="Receipt preview" />}
    </div>
  );
}

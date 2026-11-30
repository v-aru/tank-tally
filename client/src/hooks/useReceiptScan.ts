import { useState } from 'react';
import Tesseract from 'tesseract.js';
import { convertImage } from '../lib/api';
import { isHeic, ParsedReceipt, parseReceiptText } from '../lib/receipt';

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function useReceiptScan() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [ocrStatus, setOcrStatus] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadedReceiptPath, setUploadedReceiptPath] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedReceipt | null>(null);

  const runOcr = async (file: File) => {
    setOcrStatus('Reading receipt…');
    try {
      const { data } = await Tesseract.recognize(file, 'eng');
      setParsed(parseReceiptText(data.text));
      setOcrStatus('Done — please check the fields below before saving.');
    } catch (err) {
      setOcrStatus(`OCR failed (${errorMessage(err)}). Please fill in the fields manually.`);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;

    setUploadedReceiptPath(null);

    if (isHeic(file)) {
      setOcrStatus('Converting HEIC photo…');
      try {
        const { path: convertedPath } = await convertImage(file);
        setUploadedReceiptPath(convertedPath);
        const jpegBlob = await fetch(convertedPath).then((r) => r.blob());
        file = new File([jpegBlob], file.name.replace(/\.hei[cf]$/i, '.jpg'), { type: 'image/jpeg' });
      } catch (err) {
        setOcrStatus(`Could not convert HEIC photo (${errorMessage(err)}). Please fill in the fields manually.`);
        return;
      }
    }

    setReceiptFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    await runOcr(file);
  };

  const appendToFormData = (fd: FormData) => {
    if (uploadedReceiptPath) {
      fd.append('receiptPath', uploadedReceiptPath);
    } else if (receiptFile) {
      fd.append('receipt', receiptFile);
    }
  };

  return { previewUrl, ocrStatus, parsed, handleFileChange, appendToFormData };
}

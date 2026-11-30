import { useState } from 'react';
import { emailExport } from '../lib/api';
import { ExportFormat } from '../types';
import Dropdown from './Dropdown';

interface ExportControlsProps {
  month?: string;
}

const FORMAT_OPTIONS = [
  { value: 'xlsx', label: 'Excel' },
  { value: 'csv', label: 'CSV' },
  { value: 'pdf', label: 'PDF' },
];

export default function ExportControls({ month }: ExportControlsProps) {
  const [format, setFormat] = useState<ExportFormat>('xlsx');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);

  const buildQuery = () => {
    const params = new URLSearchParams({ format });
    if (month) params.set('month', month);
    return params.toString();
  };

  const handleEmail = async () => {
    setSending(true);
    setStatus('Sending…');
    try {
      await emailExport(buildQuery());
      setStatus('Sent!');
    } catch (err) {
      setStatus('');
      alert(`Could not send email: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSending(false);
      setTimeout(() => setStatus(''), 3000);
    }
  };

  return (
    <span className="export-group">
      <Dropdown value={format} options={FORMAT_OPTIONS} onChange={(v) => setFormat(v as ExportFormat)} />
      <a className="btn secondary" href={`/api/export?${buildQuery()}`}>
        Download
      </a>
      <button type="button" className="btn secondary" onClick={handleEmail} disabled={sending}>
        Email
      </button>
      <span className="export-status">{status}</span>
    </span>
  );
}

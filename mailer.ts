import nodemailer from 'nodemailer';

interface ExportAttachment {
  buffer: Buffer;
  contentType: string;
  filename: string;
}

function getTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('Email is not configured — copy .env.example to .env and fill in your SMTP details');
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export async function sendExportEmail({ buffer, contentType, filename }: ExportAttachment) {
  const transport = getTransport();
  const to = process.env.EXPORT_TO_EMAIL || process.env.SMTP_USER;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: `Tank Tally export — ${filename}`,
    text: 'Attached is your petrol bills export.',
    attachments: [{ filename, content: buffer, contentType }],
  });
}

import { fDateTime } from 'src/utils/format-time';

// ----------------------------------------------------------------------

const isMissing = (value) => value === null || value === undefined || value === '';

/** Persian digits; two decimals at most (coins can be fractional). */
export function fmtNumber(value, maximumFractionDigits = 2) {
  if (isMissing(value) || Number.isNaN(Number(value))) return '—';
  return Number(value).toLocaleString('fa-IR', { maximumFractionDigits });
}

export function fmtDateTime(value) {
  if (isMissing(value)) return '—';
  return fDateTime(value, 'YYYY/MM/DD HH:mm');
}

export function fmtSeconds(value) {
  if (isMissing(value)) return '—';
  return `${fmtNumber(value, 1)} ثانیه`;
}

export function fmtMs(value) {
  if (isMissing(value)) return '—';
  return `${fmtNumber(value, 0)} میلی‌ثانیه`;
}

/** Pretty JSON for unknown shapes (feedback, trace detail). Long values are cut. */
export function fmtJson(value, limit = 2000) {
  if (isMissing(value)) return '—';
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

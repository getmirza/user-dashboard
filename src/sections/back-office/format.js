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

/** Shorten a long id to its start and end, e.g. 0197f4…6926. */
export function compactId(value, head = 6, tail = 4) {
  const text = String(value ?? '');
  return text.length > head + tail + 1 ? `${text.slice(0, head)}…${text.slice(-tail)}` : text;
}

/** Every known way to reach a user, in order: phone, Telegram, Bale. */
export function contactWays(contact) {
  if (!contact) return [];
  return [
    ['phone', contact.phone],
    ['telegram', contact.telegram_user_id],
    ['bale', contact.bale_user_id],
  ]
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([kind, value]) => ({ kind, value: String(value) }));
}

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

const toFa = (value) => String(value).replace(/\d/g, (d) => FA_DIGITS[d]);

/** 72.4 → "۱:۱۲", 3725 → "۱:۰۲:۰۵"; empty for missing or invalid values. */
export function formatDuration(seconds) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return '';
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return toFa(h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`);
}

/** Single-line preview, cut on a word boundary. */
export function previewText(text, max = 140) {
  const flat = (text || '').replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Date and time in the Persian calendar; empty when the input is not a date. */
export function formatSessionDate(iso, timeZone) {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    dateStyle: 'medium',
    timeStyle: 'short',
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

/** Download file name; the uid is reduced to safe characters. */
export function sessionFilename(session, ext) {
  const safe = String(session?.uid || 'session')
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `mirza-session-${safe || 'session'}.${ext}`;
}

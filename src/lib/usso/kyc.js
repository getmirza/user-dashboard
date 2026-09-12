import { ussoProxyBase, ussoRefresh } from './auth';

// ----------------------------------------------------------------------
// KYC (identity verification) — cookie session via the same-origin proxy.
// Backend: usso/app/apps/identity/kyc/routes.py
// ----------------------------------------------------------------------

function extractErrorMessage(json, fallback) {
  if (!json) return fallback;
  if (json.message?.fa) return json.message.fa;
  if (json.message?.en) return json.message.en;
  if (typeof json.message === 'string') return json.message;
  if (typeof json.detail === 'string') return json.detail;
  return fallback;
}

async function kycFetch(path, { method = 'GET', body, allowRefresh = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const init = {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  };

  let res = await fetch(`${ussoProxyBase()}${path}`, init);
  if (res.status === 401 && allowRefresh) {
    const refreshed = await ussoRefresh();
    if (refreshed) res = await fetch(`${ussoProxyBase()}${path}`, init);
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    const err = new Error(extractErrorMessage(json, 'Request failed'));
    err.status = res.status;
    err.code = json?.error_code || json?.code;
    err.payload = json;
    throw err;
  }
  return json;
}

/**
 * Pad a Jalali date to the `yyyy/MM/dd` string the backend validates.
 * The API accepts Shamsi `yyyy/MM/dd` (see `normalize_birth_date`), so the
 * date is sent as entered rather than converted in the browser.
 */
export function toShamsiDate({ year, month, day }) {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}/${m}/${d}`;
}

/** POST /kyc — national code + Shamsi birth date. */
export async function submitKyc({ nationalCode, birthDate }) {
  const json = await kycFetch('/kyc', {
    method: 'POST',
    body: {
      national_code: String(nationalCode).trim(),
      birth_date: birthDate,
    },
  });
  return json?.data || json;
}

/** GET /kyc/{user_id} — latest record, or null when none exists. */
export async function fetchMyKyc(userId) {
  const uid = String(userId || '').trim();
  if (!uid) return null;
  try {
    const json = await kycFetch(`/kyc/${encodeURIComponent(uid)}`);
    return json?.data || json || null;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

// ----------------------------------------------------------------------
// Validation — mirrors utils/validators.py so errors surface before a request
// ----------------------------------------------------------------------

/** Iranian national code: 10 digits with a checksum digit. */
export function isValidNationalCode(value) {
  const code = String(value || '').trim();
  if (!/^\d{10}$/.test(code)) return false;
  // All-identical digits pass the checksum but are not real codes.
  if (/^(\d)\1{9}$/.test(code)) return false;

  const check = Number(code[9]);
  const sum = code
    .slice(0, 9)
    .split('')
    .reduce((acc, digit, i) => acc + Number(digit) * (10 - i), 0);
  const remainder = sum % 11;

  return remainder < 2 ? check === remainder : check === 11 - remainder;
}

/** Days in a Jalali month, accounting for leap years. */
export function jalaliMonthLength(year, month) {
  if (month <= 6) return 31;
  if (month <= 11) return 30;
  // Esfand: 30 days in a leap year, otherwise 29.
  const remainder = year % 33;
  const leap = [1, 5, 9, 13, 17, 22, 26, 30].includes(remainder);
  return leap ? 30 : 29;
}

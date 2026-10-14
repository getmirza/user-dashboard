// Helpers for the RFC 8628 device approval page (/auth/device).

/** Normalize a typed or linked user_code to USSO's XXXX-XXXX form. */
export function formatUserCode(raw) {
  const clean = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
}

/** USSO errors are {error_code, detail, message: {fa, en} | string}. */
export function deviceErrorMessage(body, lang, fallback) {
  const message = body?.message;
  if (typeof message === 'string' && message) return message;
  return message?.[lang] || fallback;
}

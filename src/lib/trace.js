/* eslint-disable no-bitwise -- RFC 9562 UUID7 bit layout needs bit operations */
// Request trace ID (`X-Trace-ID`), same contract as the Mirza backend services:
// a canonical UUID (v7 when minted here), echoed back, never overwriting a valid
// one, and sent only to the page's own origin (never to third parties).

export const TRACE_ID_HEADER = 'X-Trace-ID';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_RAW_LENGTH = 64;

/** UUID7: 48-bit ms timestamp, version 7, RFC 9562 layout. */
export function newTraceId(now = Date.now()) {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  const ms = BigInt(now) & 0xffffffffffffn;
  for (let i = 0; i < 6; i += 1) {
    bytes[i] = Number((ms >> BigInt(8 * (5 - i))) & 0xffn);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** The canonical lowercase UUID for `raw`, or null when missing or malformed. */
export function sanitizeTraceId(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_RAW_LENGTH) return null;
  const candidate = raw.trim().toLowerCase();
  return UUID_RE.test(candidate) ? candidate : null;
}

/** `raw` when it is a valid trace ID, else a fresh one. */
export function resolveTraceId(raw) {
  return sanitizeTraceId(raw) ?? newTraceId();
}

/** True for relative URLs and URLs on `origin`; third-party hosts are never traced. */
export function isSameOrigin(url, origin) {
  try {
    return new URL(url, origin).origin === origin;
  } catch {
    return false;
  }
}

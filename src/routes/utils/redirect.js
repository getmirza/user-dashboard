// Base used only to resolve relative targets. A relative target is safe when
// it stays on this origin after the browser's own URL parsing.
const PARSE_BASE = 'https://return-check.invalid';

/**
 * True when the string has whitespace, a control character or a backslash.
 * Browsers drop tab, CR and LF and read "\" as "/" while parsing a URL, so
 * "/\t/evil.com" turns into "//evil.com" and leaves the site.
 */
function hasUnsafeCharacters(value) {
  if (/[\s\\]/.test(value)) return true;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

function isAllowedHost(hostname) {
  return (
    hostname === 'getmirza.ir' ||
    hostname.endsWith('.getmirza.ir') ||
    hostname === 'usso.uln.me' ||
    hostname.endsWith('.uln.me')
  );
}

/**
 * Validates whether a target redirect URL is safe to navigate to.
 * Prevents open-redirect attacks by only allowing:
 * 1. Relative paths that stay on this origin after URL parsing
 * 2. https URLs without credentials on official Mirza domains (getmirza.ir
 *    and subdomains) or USSO / internal domains (usso.uln.me, uln.me
 *    subdomains)
 */
export function isSafeRedirectUrl(target) {
  if (typeof target !== 'string' || !target) return false;
  if (hasUnsafeCharacters(target)) return false;

  if (target.startsWith('/')) {
    if (target.startsWith('//')) return false;
    try {
      return new URL(target, PARSE_BASE).origin === PARSE_BASE;
    } catch {
      return false;
    }
  }

  try {
    const url = new URL(target);
    if (url.protocol !== 'https:' || url.username || url.password) return false;
    return isAllowedHost(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Returns the target if safe, otherwise falls back to default fallback path.
 */
export function sanitizeRedirectUrl(target, fallback = '/dashboard') {
  return isSafeRedirectUrl(target) ? target : fallback;
}

/**
 * Validates whether a target redirect URL is safe to navigate to.
 * Prevents open-redirect attacks by only allowing:
 * 1. Relative paths starting with '/' (and not protocol-relative '//')
 * 2. Official Mirza domains (getmirza.ir and subdomains)
 * 3. USSO / internal domains (usso.uln.me, uln.me subdomains)
 */
export function isSafeRedirectUrl(target) {
  if (!target || typeof target !== 'string') return false;

  const trimmed = target.trim();
  if (!trimmed) return false;

  // Allow safe relative paths
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    return true;
  }

  try {
    const url = new URL(trimmed);
    const protocol = url.protocol.toLowerCase();
    if (protocol !== 'http:' && protocol !== 'https:') {
      return false;
    }

    const hostname = url.hostname.toLowerCase();
    return (
      hostname === 'getmirza.ir' ||
      hostname.endsWith('.getmirza.ir') ||
      hostname === 'usso.uln.me' ||
      hostname.endsWith('.uln.me')
    );
  } catch {
    return false;
  }
}

/**
 * Returns the target if safe, otherwise falls back to default fallback path.
 */
export function sanitizeRedirectUrl(target, fallback = '/dashboard') {
  return isSafeRedirectUrl(target) ? target.trim() : fallback;
}

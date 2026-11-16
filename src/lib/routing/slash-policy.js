// What the site does with a request path before rendering.
//
// Pages keep their trailing slash (/back-office -> /back-office/), as Next's
// `trailingSlash: true` did. That redirect is permanent (308) and browsers keep
// it forever, so it must never be sent for an address that belongs to another
// service. Those addresses (/api/ai/…, /api/saas/…) only reach this site when
// that service is restarting and its route is briefly gone. On 2026-11-16 that
// left /api/ai/v1/backoffice/compare/me redirected to …/me/ in the owner's
// Chrome, and the back-office page broke with a mixed-content error.
// Now such paths get a plain, uncached 503 instead.

/** API routes this site serves itself (src/app/api/*). */
const OWN_API_PREFIXES = ['/api/proxy', '/api/usso'];

function isOwnApi(pathname) {
  return OWN_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function looksLikeFile(pathname) {
  const last = pathname.split('/').pop() || '';
  return last.includes('.');
}

/**
 * @param {string} pathname
 * @returns {{ action: 'unavailable' } | { action: 'redirect', pathname: string } | { action: 'next' }}
 */
export function slashPolicy(pathname) {
  if (pathname.startsWith('/api/') && !isOwnApi(pathname)) {
    return { action: 'unavailable' };
  }
  if (pathname.startsWith('/_next/') || pathname.endsWith('/') || looksLikeFile(pathname)) {
    return { action: 'next' };
  }
  return { action: 'redirect', pathname: `${pathname}/` };
}

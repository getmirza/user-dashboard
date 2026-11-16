import { NextResponse } from 'next/server';

import { slashPolicy } from 'src/lib/routing/slash-policy';

// Runs before every request (Next 16 "proxy", formerly middleware).
// Replaces Next's built-in trailing-slash redirect (turned off with
// skipTrailingSlashRedirect in next.config.mjs); see slash-policy.js for why.

export function proxy(request) {
  const decision = slashPolicy(request.nextUrl.pathname);

  if (decision.action === 'unavailable') {
    return NextResponse.json(
      { error: 'service_unavailable', detail: 'This service is restarting. Try again shortly.' },
      { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '5' } }
    );
  }

  if (decision.action === 'redirect') {
    // Built by hand: NextURL drops the trailing slash when it formats, which
    // would redirect a page to itself forever. Scheme and host come from
    // Traefik's headers so the redirect stays on https://getmirza.ir.
    const proto =
      request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '');
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    return new NextResponse(null, {
      status: 308,
      headers: { Location: `${proto}://${host}${decision.pathname}${request.nextUrl.search}` },
    });
  }

  return NextResponse.next();
}

import { NextResponse } from 'next/server';

import { CONFIG } from 'src/global-config';
import { resolveTraceId, TRACE_ID_HEADER } from 'src/lib/trace';

// ----------------------------------------------------------------------
// Same-origin BFF proxy → USSO (no CORS on sso.getmirza.ir).
// Cookie auth is the source of truth; we set upstream cookies on this app's host.
// JWTs stay HttpOnly — they are never copied into the JSON body.
// ----------------------------------------------------------------------

const DEFAULT_USSO_API_BASE = 'https://sso.getmirza.ir/api/sso/v1';
const ALLOWED_PREFIXES = [
  'captcha/',
  'auth/',
  'profiles/',
  'workspaces/',
  'credentials/',
  'users/',
  'identifiers/',
];
const ALLOWED_EXACT_PATHS = ['tenants/config', 'oauth/consent', 'oauth/consent-info'];

function ussoBase() {
  return (
    CONFIG.ussoApiBase ||
    process.env.NEXT_PUBLIC_USSO_API_BASE ||
    DEFAULT_USSO_API_BASE
  ).replace(/\/$/, '');
}

function isAllowedPath(path) {
  const clean = String(path || '').replace(/\/+$/, '');
  if (ALLOWED_EXACT_PATHS.includes(clean)) return true;
  return ALLOWED_PREFIXES.some((prefix) => path === prefix.slice(0, -1) || path.startsWith(prefix));
}

function isOAuthPath(path) {
  return String(path || '').startsWith('oauth/');
}

/** USSO redirects `/me/` → `/me`; avoid trailing slashes on the upstream URL. */
function buildTargetUrl(path, searchParams) {
  const clean = String(path || '').replace(/\/+$/, '');
  const qs = searchParams?.toString();
  return `${ussoBase()}/${clean}${qs ? `?${qs}` : ''}`;
}

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const real = request.headers.get('x-real-ip');
  if (real) return real.trim();
  return '';
}

/** Browsers omit Origin on same-origin GET; derive the page origin for WebAuthn. */
function resolveBrowserOrigin(request) {
  const direct = request.headers.get('origin');
  if (direct) return direct;

  const explicit = request.headers.get('x-browser-origin');
  if (explicit) return explicit;

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!host) return null;

  const hostname = host.split(',')[0].trim();
  const proto = (request.headers.get('x-forwarded-proto') || 'https').split(',')[0].trim();
  return `${proto}://${hostname}`;
}

function getUpstreamSetCookies(upstream) {
  const getSetCookie = upstream.headers.getSetCookie?.bind(upstream.headers);
  if (typeof getSetCookie === 'function') {
    const list = getSetCookie();
    if (list?.length) return list;
  }
  const single = upstream.headers.get('set-cookie');
  return single ? [single] : [];
}

function decodeCookieValue(raw) {
  const value = String(raw || '').trim();
  if (!value || value === '""' || value === "''") return null;
  const unquoted = value.replace(/^"|"$/g, '');
  try {
    return decodeURIComponent(unquoted);
  } catch {
    return unquoted;
  }
}

/**
 * A proxy response is received by this app's browser origin.  Keep cookies
 * host-only so this works for both getmirza.ir and *.uln.me; a response from
 * getmirza.ir is not allowed to set Domain=.uln.me (and vice versa).
 */
function rewriteSetCookieForAppHost(raw) {
  const parts = String(raw)
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) return null;

  const [nameValue, ...attrs] = parts;
  if (!nameValue.includes('=')) return null;

  let httpOnly = false;
  let maxAge = null;
  let expires = null;

  for (const attr of attrs) {
    const lower = attr.toLowerCase();
    if (lower === 'httponly') httpOnly = true;
    else if (lower.startsWith('max-age=')) maxAge = attr;
    else if (lower.startsWith('expires=')) expires = attr;
  }

  const out = [nameValue, 'Path=/', 'SameSite=Lax', 'Secure'];
  if (httpOnly) out.push('HttpOnly');
  if (maxAge) out.push(maxAge);
  if (expires) out.push(expires);
  return out.join('; ');
}

function forwardSetCookie(upstream, response) {
  for (const cookie of getUpstreamSetCookies(upstream)) {
    const rewritten = rewriteSetCookieForAppHost(cookie);
    if (rewritten) response.headers.append('set-cookie', rewritten);
  }
}

function extractAltchaPayloadFromSetCookie(upstream) {
  for (const raw of getUpstreamSetCookies(upstream)) {
    const match = String(raw).match(/(?:^|,\s*)altcha_payload=([^;]*)/i);
    if (!match) continue;
    const value = decodeCookieValue(match[1]);
    if (value) return value;
  }
  return null;
}

function mergeCodeIntoPayload(clientPayload, code) {
  if (!clientPayload || typeof clientPayload !== 'string' || !code) return clientPayload;
  try {
    const padded = clientPayload + '='.repeat((4 - (clientPayload.length % 4)) % 4);
    const decoded = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
    if (!decoded || typeof decoded !== 'object') return clientPayload;
    decoded.code = String(code).toLowerCase();
    return Buffer.from(JSON.stringify(decoded), 'utf8').toString('base64').replace(/=+$/, '');
  } catch {
    return clientPayload;
  }
}

async function proxy(request, context) {
  const params = await context.params;
  const path = (params.path || []).join('/');

  if (!path || !isAllowedPath(path)) {
    return NextResponse.json({ detail: 'Path not allowed' }, { status: 403 });
  }

  const targetUrl = buildTargetUrl(path, request.nextUrl.searchParams);
  const headers = new Headers();
  const accept = request.headers.get('accept');
  const contentType = request.headers.get('content-type');
  const cookie = request.headers.get('cookie');
  const altcha = request.headers.get('x-altcha-payload');
  const userAgent = request.headers.get('user-agent');
  const fingerprint = request.headers.get('x-fingerprint');
  const browserOrigin = resolveBrowserOrigin(request);
  const ip = clientIp(request);

  const traceId = resolveTraceId(request.headers.get(TRACE_ID_HEADER));
  headers.set(TRACE_ID_HEADER, traceId);
  if (accept) headers.set('accept', accept);
  else headers.set('accept', 'application/json');
  if (contentType) headers.set('content-type', contentType);
  if (cookie) headers.set('cookie', cookie);
  if (altcha) headers.set('x-altcha-payload', altcha);
  if (userAgent) headers.set('user-agent', userAgent);
  if (fingerprint) headers.set('x-fingerprint', fingerprint);
  // Forward page origin so USSO WebAuthn binds rp_id to getmirza.ir.
  if (browserOrigin) headers.set('origin', browserOrigin);
  if (ip) {
    headers.set('x-forwarded-for', ip);
    headers.set('x-real-ip', ip);
  }

  const init = {
    method: request.method,
    headers,
    redirect: 'manual',
  };

  let requestText = '';
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    requestText = await request.text();
    if (requestText) init.body = requestText;
  }

  let upstream;
  try {
    upstream = await fetch(targetUrl, init);
    // Follow one same-host redirect (e.g. trailing-slash) without dropping cookies.
    // OAuth redirects (consent → client redirect_uri) belong to the browser.
    if (!isOAuthPath(path) && [301, 302, 307, 308].includes(upstream.status)) {
      const location = upstream.headers.get('location');
      if (location) {
        const nextUrl = new URL(location, targetUrl);
        if (nextUrl.hostname === new URL(ussoBase()).hostname) {
          upstream = await fetch(nextUrl.toString(), init);
        }
      }
    }
  } catch (error) {
    return NextResponse.json(
      { detail: error?.message || 'USSO proxy failed', error_code: 'usso_proxy_error' },
      { status: 502 }
    );
  }

  const contentTypeOut = upstream.headers.get('content-type') || 'application/json';
  let responseBody = await upstream.arrayBuffer();

  const isJson = contentTypeOut.includes('json');
  const cleanPath = path.replace(/\/+$/, '');
  const isCaptchaVerify = cleanPath === 'captcha/verify' || cleanPath.startsWith('captcha/verify');

  if (isJson && isCaptchaVerify) {
    try {
      const upstreamJson = JSON.parse(new TextDecoder().decode(responseBody));

      if (isCaptchaVerify) {
        let clientPayload = null;
        let code = null;
        try {
          const body = requestText ? JSON.parse(requestText) : null;
          clientPayload = body?.payload ?? null;
          code = body?.code ?? null;
        } catch {
          clientPayload = null;
        }

        const cookiePayload = extractAltchaPayloadFromSetCookie(upstream);
        const fixedPayload =
          cookiePayload ||
          (typeof clientPayload === 'string' ? mergeCodeIntoPayload(clientPayload, code) : null);

        if (upstreamJson?.verified && fixedPayload && typeof fixedPayload === 'string') {
          responseBody = new TextEncoder().encode(
            JSON.stringify({ ...upstreamJson, payload: fixedPayload })
          );
        }
      }
    } catch {
      // keep original body
    }
  }

  const response = new NextResponse(responseBody, {
    status: upstream.status,
    headers: {
      'content-type': contentTypeOut,
    },
  });

  // Native form POST to oauth/consent: the browser follows this Location,
  // including custom app schemes such as `ir.getmirza.flow:/oauth?code=…`.
  const location = upstream.headers.get('location');
  if (location && isOAuthPath(path) && upstream.status >= 300 && upstream.status < 400) {
    response.headers.set('location', new URL(location, targetUrl).toString());
  }

  response.headers.set(TRACE_ID_HEADER, traceId);
  const retryAfter = upstream.headers.get('retry-after');
  if (retryAfter) response.headers.set('retry-after', retryAfter);

  forwardSetCookie(upstream, response);
  return response;
}

export async function GET(request, context) {
  return proxy(request, context);
}

export async function POST(request, context) {
  return proxy(request, context);
}

export async function PUT(request, context) {
  return proxy(request, context);
}

export async function PATCH(request, context) {
  return proxy(request, context);
}

export async function DELETE(request, context) {
  return proxy(request, context);
}

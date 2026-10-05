import { CONFIG } from 'src/global-config';
import { purgeLegacyAccessToken } from 'src/lib/auth-token';

// ----------------------------------------------------------------------
// Cookie-only USSO session. Identity comes from GET /auth/me.
// Refresh is GET /auth/refresh (HttpOnly cookie). Nothing is stored in
// localStorage.
// ----------------------------------------------------------------------

const DEFAULT_USSO_API_BASE = 'https://sso.getmirza.ir/api/sso/v1';

export function ussoApiBase() {
  return (
    CONFIG.ussoApiBase ||
    process.env.NEXT_PUBLIC_USSO_API_BASE ||
    DEFAULT_USSO_API_BASE
  ).replace(/\/$/, '');
}

export function ussoProxyBase() {
  return ussoApiBase();
}

export function ussoEndpoint(path = '') {
  const cleanPath = String(path).replace(/^\/+|\/+$/g, '');
  return cleanPath ? `${ussoApiBase()}/${cleanPath}` : ussoApiBase();
}

/**
 * Public tenant config via BFF. Used to show USSO social providers
 * from tenant config without opening the USSO dashboard.
 */
export async function ussoPublicConfig() {
  try {
    const res = await fetch(ussoEndpoint('tenants/config'), {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Map USSO public tenant config → buttons/methods this page should render.
 * Social providers come from `integration` (oauth_secrets + oauth_providers).
 * Password / OTP / magic-link come from `auth.login_flow`.
 */
export function parseUssoPublicConfig(config) {
  const integration = Array.isArray(config?.integration)
    ? config.integration.map((item) => String(item).toLowerCase().trim()).filter(Boolean)
    : [];
  const flow = config?.auth?.login_flow || {};
  const identifiers = Array.isArray(flow.allowed_identifiers)
    ? flow.allowed_identifiers.map((item) => String(item))
    : [];
  const methods = Array.isArray(flow.steps?.[0]?.methods)
    ? flow.steps[0].methods.map((item) => String(item))
    : [];
  const identifierPatterns =
    config?.auth?.identifier_patterns && typeof config.auth.identifier_patterns === 'object'
      ? config.auth.identifier_patterns
      : {};

  const socialProviders = [...new Set(integration)];
  if (config?.telegram_client_id && !socialProviders.includes('telegram')) {
    socialProviders.push('telegram');
  }
  if (
    methods.includes('telegram_token') &&
    config?.telegram_client_id &&
    !socialProviders.includes('telegram')
  ) {
    socialProviders.push('telegram');
  }

  return {
    identifiers,
    identifierPatterns,
    methods,
    socialProviders,
    telegramClientId: config?.telegram_client_id ? String(config.telegram_client_id) : '',
    canPassword: methods.includes('password') || methods.length === 0,
    canPhoneOtp: methods.includes('phone/otp'),
    canMagicLink: methods.includes('magic_link'),
  };
}

/**
 * Start USSO OAuth in the browser.
 * Must hit USSO directly so Google/Telegram callback cookies stay on .getmirza.ir.
 */
export function ussoOAuthAuthorizeUrl(provider, returnUrl) {
  const params = new URLSearchParams({ return_url: returnUrl, handoff: 'true' });
  return `${ussoApiBase()}/auth/oauth/${encodeURIComponent(provider)}/authorize?${params}`;
}

/** Non-HttpOnly flag cookie USSO sets alongside access/refresh. */
export function isUssoCookieSessionAvailable() {
  if (typeof document === 'undefined') return false;
  return /(?:^|;\s*)usso-(?:access|refresh)-available=true(?:;|$)/.test(document.cookie);
}

function extractErrorMessage(json, fallback = 'Request failed') {
  if (!json) return fallback;
  // Prefer the localized message; `detail` is a developer string.
  if (json.message?.fa) return json.message.fa;
  if (typeof json.detail === 'string') return json.detail;
  if (json.message?.en) return json.message.en;
  if (typeof json.message === 'string') return json.message;
  return fallback;
}

export function detectIdentifierType(value, patterns = {}) {
  const normalizeDigits = (input) =>
    Array.from(input, (char) => {
      const code = char.codePointAt(0);
      if (code >= 0x660 && code <= 0x669) return String(code - 0x660);
      if (code >= 0x6f0 && code <= 0x6f9) return String(code - 0x6f0);
      return char;
    }).join('');
  const v = normalizeDigits(String(value || '').trim());
  const matches = (type, fallback) => {
    const pattern = patterns?.[type];
    if (typeof pattern === 'string') {
      try {
        return new RegExp(pattern).test(v.replace(/[\s\-()]/g, ''));
      } catch {
        return fallback;
      }
    }
    return fallback;
  };
  if (matches('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))) return 'email';
  if (matches('phone', /^(\+98|0098|98|09)\d+$/.test(v.replace(/[\s\-()]/g, '')))) {
    return 'phone';
  }
  return 'username';
}

export async function ussoLoginAttempt({ identifier, type, captchaPayload } = {}) {
  const id = String(identifier || '').trim();
  const identifierType = type || detectIdentifierType(id);
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (captchaPayload) headers['x-altcha-payload'] = captchaPayload;
  const res = await fetch(ussoEndpoint('auth/login-attempts'), {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ identifier: id, type: identifierType }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(extractErrorMessage(json, 'Login failed'));
  return { ...json, identifierType };
}

export async function ussoRequestLoginOtp({ identifier, type, captchaPayload } = {}) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (captchaPayload) headers['x-altcha-payload'] = captchaPayload;
  const res = await fetch(ussoEndpoint('auth/request-otp'), {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({
      identifier: String(identifier || '').trim(),
      type,
      channel_type: type === 'email' ? 'email' : 'sms',
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(extractErrorMessage(json, 'ارسال کد ناموفق بود'));
  return json;
}

export async function ussoRefresh() {
  const res = await fetch(ussoEndpoint('auth/refresh'), {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });

  if (res.status === 401 || !res.ok) return null;

  try {
    return (await res.json()) ?? {};
  } catch {
    return {};
  }
}

/**
 * Login via panel → USSO proxy.
 * Success = HTTP 200 + completed/refreshed (cookie session).
 */
export async function ussoLogin({
  identifier,
  type,
  password,
  method = 'password',
  captchaPayload,
} = {}) {
  const id = String(identifier || '').trim();
  const identifierType = type || detectIdentifierType(id);
  const body = {
    method,
    type: identifierType,
    identifier: id,
    secret: password,
  };

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (captchaPayload) {
    headers['x-altcha-payload'] = captchaPayload;
  }

  const res = await fetch(ussoEndpoint('auth/login'), {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(body),
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw ussoError(res, json, 'Login failed');
  }

  return finishCookieSession(json);
}

/** Error with HTTP status, error_code and Retry-After seconds attached. */
function ussoError(res, json, fallback) {
  const err = new Error(extractErrorMessage(json, fallback));
  err.status = res.status;
  err.code = json?.error_code;
  const retryAfter = Number(json?.retry_after || res.headers.get('retry-after'));
  if (Number.isFinite(retryAfter) && retryAfter > 0) err.retryAfter = retryAfter;
  return err;
}

/**
 * Telegram Login JS SDK → USSO POST /auth/telegram { id_token }.
 */
export async function ussoTelegramLogin(idToken) {
  const token = String(idToken || '').trim();
  if (!token) {
    throw new Error('Telegram login did not return a token');
  }

  const res = await fetch(ussoEndpoint('auth/telegram'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ id_token: token }),
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new Error(extractErrorMessage(json, 'Telegram login failed'));
  }

  return finishCookieSession(json);
}

/** Redeem the one-time code returned after a cross-domain OAuth login. */
export async function ussoRedeemOAuthHandoff(code) {
  const handoff = String(code || '').trim();
  if (!handoff) throw new Error('کد بازگشت ورود نامعتبر است');

  const res = await fetch(
    `${ussoProxyBase()}/auth/oauth/handoff?code=${encodeURIComponent(handoff)}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    }
  );

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  if (!res.ok) throw ussoError(res, json, 'OAuth login could not be completed');

  return finishCookieSession(json);
}

async function finishCookieSession(json) {
  const status = json?.status || 'completed';

  if (status === 'verification_required') {
    const err = new Error('حساب هنوز تکمیل/تأیید نشده است.');
    err.code = 'verification_required';
    err.payload = json;
    throw err;
  }
  if (status === 'mfa_required') {
    const err = new Error('ورود چندمرحله‌ای لازم است.');
    err.code = 'mfa_required';
    err.payload = json;
    throw err;
  }
  if (status && status !== 'completed' && status !== 'refreshed') {
    throw new Error(`وضعیت ورود: ${status}`);
  }

  purgeLegacyAccessToken();

  let user = null;
  try {
    user = await ussoMe();
    if (!user && isUssoCookieSessionAvailable()) {
      await ussoRefresh();
      user = await ussoMe({ allowRefresh: false });
    }
  } catch {
    user = null;
  }

  if (!user && !isUssoCookieSessionAvailable()) {
    throw new Error('ورود انجام شد ولی نشست کاربر برقرار نشد');
  }

  return { payload: json, status, user };
}

/**
 * Current user via cookie session. GET /auth/me is the source of truth.
 */
export async function ussoMe({ allowRefresh = true } = {}) {
  const load = () =>
    fetch(ussoEndpoint('auth/me'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });

  let res = await load();
  if (res.ok) {
    const data = await res.json();
    return data?.data || data?.user || data || null;
  }

  if (res.status === 401 && allowRefresh) {
    const refreshed = await ussoRefresh();
    if (refreshed) {
      return ussoMe({ allowRefresh: false });
    }
  }

  return null;
}

/**
 * List workspaces the current session's user belongs to.
 */
export async function ussoWorkspacesMine() {
  const load = () =>
    fetch(ussoEndpoint('workspaces/mine'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });

  let res = await load();
  if (res.status === 401) {
    const refreshed = await ussoRefresh();
    if (!refreshed) return [];
    res = await load();
  }

  if (!res.ok) return [];

  const json = await res.json();
  return json?.items || json?.data?.items || [];
}

/**
 * Switch the active session into another workspace.
 * Refresh token stays in its httpOnly cookie — never read/sent from JS.
 */
export async function ussoWorkspaceLogin(workspaceId) {
  const payload = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ workspace_id: workspaceId }),
  };

  let res = await fetch(ussoEndpoint('auth/workspace-login'), payload);
  if (res.status === 401) {
    const refreshed = await ussoRefresh();
    if (refreshed) {
      res = await fetch(ussoEndpoint('auth/workspace-login'), payload);
    }
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new Error(extractErrorMessage(json, 'Workspace switch failed'));
  }

  return json;
}

/**
 * Create a workspace for the current user (POST /workspaces/mine).
 * The self-create path always adds the caller as a member; plain
 * POST /workspaces is the tenant-catalog path and does not, so an admin's
 * new workspace would be missing from /workspaces/mine.
 */
export async function ussoCreateWorkspace({ name }) {
  const trimmed = String(name || '').trim();
  if (!trimmed) {
    throw new Error('Workspace name is required');
  }

  const payload = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ name: trimmed }),
  };

  let res = await fetch(ussoEndpoint('workspaces/mine'), payload);
  if (res.status === 401) {
    const refreshed = await ussoRefresh();
    if (refreshed) {
      res = await fetch(ussoEndpoint('workspaces/mine'), payload);
    }
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new Error(extractErrorMessage(json, 'Failed to create workspace'));
  }

  return json?.data || json;
}

export async function ussoLogout() {
  try {
    await fetch(ussoEndpoint('auth/logout'), {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
  } catch {
    // ignore network errors on logout
  } finally {
    purgeLegacyAccessToken();
  }
}

function passkeyRequestHeaders(extra = {}) {
  const headers = { Accept: 'application/json', ...extra };
  if (typeof window !== 'undefined' && window.location?.origin) {
    headers['x-browser-origin'] = window.location.origin;
  }
  return headers;
}

/** GET /auth/passkey — WebAuthn authentication challenge. */
export async function ussoPasskeyChallenge() {
  const res = await fetch(ussoEndpoint('auth/passkey'), {
    method: 'GET',
    credentials: 'include',
    headers: passkeyRequestHeaders(),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  if (!res.ok) {
    throw new Error(extractErrorMessage(json, 'Passkey challenge failed'));
  }
  return json;
}

/** POST /auth/passkey assertion and establish session cookies. */
export async function ussoPasskeyComplete(assertion) {
  const res = await fetch(ussoEndpoint('auth/passkey'), {
    method: 'POST',
    credentials: 'include',
    headers: passkeyRequestHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(assertion),
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  if (!res.ok) {
    throw new Error(extractErrorMessage(json, 'Passkey login failed'));
  }

  return finishCookieSession(json);
}

/**
 * Passkey login: GET challenge → browser assertion → POST /auth/passkey.
 * Pass a pre-built assertion to skip the browser prompt (conditional UI).
 */
export async function ussoPasskeyLogin(existingAssertion = null) {
  const { getPasskeyAssertion } = await import('./webauthn');

  const assertion = existingAssertion || (await getPasskeyAssertion(await ussoPasskeyChallenge()));

  return ussoPasskeyComplete(assertion);
}

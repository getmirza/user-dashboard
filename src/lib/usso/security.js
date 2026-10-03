import { ussoRefresh, ussoEndpoint } from './auth';
import { createPasskeyCredential } from './webauthn';

// ----------------------------------------------------------------------
// Sensitive account actions: OTP step-up → secure-token → password/passkey.
// Does not redirect on 401 (caller shows the error / step-up UI).
// ----------------------------------------------------------------------

function extractErrorMessage(json, fallback = 'Request failed') {
  if (!json) return fallback;
  if (typeof json.detail === 'string') return json.detail;
  if (json.message?.fa) return json.message.fa;
  if (json.message?.en) return json.message.en;
  if (typeof json.message === 'string') return json.message;
  return fallback;
}

async function parseJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function ussoFetch(path, { method = 'GET', body, captchaPayload, allowRefresh = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (captchaPayload) {
    headers['x-altcha-payload'] = captchaPayload;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    headers['x-browser-origin'] = window.location.origin;
  }

  const init = {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  };

  let res = await fetch(ussoEndpoint(path), init);
  if (res.status === 401 && allowRefresh) {
    const refreshed = await ussoRefresh();
    if (refreshed) {
      res = await fetch(ussoEndpoint(path), init);
    }
  }

  const json = await parseJson(res);
  if (!res.ok) {
    const err = new Error(extractErrorMessage(json, 'Request failed'));
    err.status = res.status;
    err.code = json?.error_code || json?.code;
    err.payload = json;
    throw err;
  }
  return json;
}

export const SECURE_TOKEN_ERROR_CODES = new Set([
  'secure_token_required',
  'secure_token_invalid',
  'secure_token_user_mismatch',
]);

export function isSecureTokenError(err) {
  const code = String(err?.code || err?.payload?.error_code || '').trim();
  return SECURE_TOKEN_ERROR_CODES.has(code);
}

/** GET /auth/secure-token/status — true when usso-secure-token cookie is valid. */
export async function ussoProbeSecureToken() {
  return ussoFetch('/auth/secure-token/status/');
}

export async function ussoListApiKeys() {
  const json = await ussoFetch('/apikeys?offset=0&limit=100');
  return json?.items || json?.data?.items || [];
}

/** GET /apikeys/scopes — scopes the caller may grant to a key bound to themselves. */
export async function ussoListGrantableApiKeyScopes() {
  const json = await ussoFetch('/apikeys/scopes');
  const data = json?.data || json || {};
  return {
    scopes: Array.isArray(data.scopes) ? data.scopes : [],
    selfServiceScopes: Array.isArray(data.self_service_scopes) ? data.self_service_scopes : [],
  };
}

export async function ussoCreateApiKey(data) {
  return ussoFetch('/apikeys', { method: 'POST', body: data });
}

export async function ussoDeleteApiKey(uid) {
  return ussoFetch(`/apikeys/${encodeURIComponent(uid)}`, { method: 'DELETE' });
}

export function pickStepUpIdentifier(user, profile, identifiers = []) {
  const merged = [
    ...(Array.isArray(identifiers) ? identifiers : []),
    ...(profile?.identifiers || profile?.user_data?.identifiers || []),
  ];

  const phone =
    user?.phoneNumber ||
    user?.phone ||
    merged.find((item) => String(item?.type || '').toLowerCase() === 'phone')?.identifier ||
    null;
  if (phone) {
    return { type: 'phone', identifier: String(phone), method: 'phone/otp', label: 'phone' };
  }

  const email =
    user?.email ||
    merged.find((item) => String(item?.type || '').toLowerCase() === 'email')?.identifier ||
    null;
  if (email) {
    return { type: 'email', identifier: String(email), method: 'email/otp', label: 'email' };
  }

  return null;
}

export async function ussoListMyIdentifiers(userId) {
  const uid = String(userId || '').trim();
  if (!uid) return [];
  const json = await ussoFetch(`/users/${encodeURIComponent(uid)}/identifiers/?offset=0&limit=50`);
  return json?.items || json?.data?.items || [];
}

/** Bootstrap first phone/email (no secure-token required on USSO when user has none). */
export async function ussoAddIdentifier(userId, { type, identifier, isPrimary = true }) {
  const uid = String(userId || '').trim();
  return ussoFetch(`/users/${encodeURIComponent(uid)}/identifiers/`, {
    method: 'POST',
    body: {
      type,
      identifier: String(identifier || '').trim(),
      is_primary: Boolean(isPrimary),
    },
  });
}

export async function ussoVerifyIdentifier(userId, identifierId, code) {
  const uid = String(userId || '').trim();
  const id = String(identifierId || '').trim();
  return ussoFetch(
    `/users/${encodeURIComponent(uid)}/identifiers/${encodeURIComponent(id)}/verify/`,
    {
      method: 'POST',
      body: { code: String(code || '').trim() },
    }
  );
}

export async function ussoResendIdentifierVerification(userId, identifierId) {
  const uid = String(userId || '').trim();
  const id = String(identifierId || '').trim();
  return ussoFetch(
    `/users/${encodeURIComponent(uid)}/identifiers/${encodeURIComponent(id)}/resend/`,
    { method: 'POST', body: {} }
  );
}

/** POST /auth/request-otp (requires Altcha payload). */
export async function ussoRequestOtp({ type, identifier, channelType, captchaPayload }) {
  return ussoFetch('/auth/request-otp/', {
    method: 'POST',
    captchaPayload,
    body: {
      type,
      identifier,
      channel_type: channelType || (type === 'email' ? 'email' : 'sms'),
    },
  });
}

/** POST /auth/secure-token — sets usso-secure-token cookie when cookie auth is preferred. */
export async function ussoIssueSecureToken({ type, identifier, method, secret }) {
  return ussoFetch('/auth/secure-token/', {
    method: 'POST',
    body: { type, identifier, method, secret },
  });
}

/** POST /auth/password — requires secure-token; revokes all sessions. */
export async function ussoSetPassword({ newPassword }) {
  return ussoFetch('/auth/password/', {
    method: 'POST',
    body: { new_password: newPassword },
  });
}

export async function ussoListCredentials({ offset = 0, limit = 50 } = {}) {
  const json = await ussoFetch(`/credentials/?offset=${offset}&limit=${limit}`);
  return {
    items: json?.items || json?.data?.items || [],
    total: json?.total ?? json?.data?.total ?? 0,
  };
}

export async function ussoListPasskeys() {
  const { items, total } = await ussoListCredentials();
  const passkeys = items.filter((item) => {
    const method = String(item?.method || '').toLowerCase();
    return method === 'webauthn' || method === 'passkey';
  });
  return { items: passkeys, total };
}

export async function ussoDeleteCredential(uid) {
  return ussoFetch(`/credentials/${encodeURIComponent(uid)}/`, {
    method: 'DELETE',
  });
}

export async function ussoRegisterPasskey() {
  const options = await ussoFetch('/credentials/passkey/', { method: 'GET' });
  const assertion = await createPasskeyCredential(options);
  return ussoFetch('/credentials/passkey/', {
    method: 'POST',
    body: assertion,
  });
}

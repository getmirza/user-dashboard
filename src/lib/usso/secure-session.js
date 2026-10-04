'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';

import { ussoEndpoint, ussoOAuthAuthorizeUrl } from './auth';
import { isWebAuthnAvailable, getPasskeyAssertion } from './webauthn';
import {
  ussoRequestOtp,
  isSecureTokenError,
  ussoIssueSecureToken,
  ussoProbeSecureToken,
} from './security';

// ----------------------------------------------------------------------
// Secure session (USSO `usso-secure-token`, 10 minutes) for sensitive
// actions: creating/revoking API keys, password, passkeys.
//
// Ways to get one, in order of friction:
//   1. Passkey — one step, no captcha, no OTP.
//   2. OAuth re-login (e.g. Google) — forced fresh sign-in; not Telegram.
//   3. OTP to a verified phone/email — needs captcha (anti-abuse on SMS).
// ----------------------------------------------------------------------

async function fetchJson(path, init = {}) {
  const headers = { Accept: 'application/json', ...(init.headers || {}) };
  if (typeof window !== 'undefined' && window.location?.origin) {
    headers['x-browser-origin'] = window.location.origin;
  }
  const res = await fetch(ussoEndpoint(path), { credentials: 'include', ...init, headers });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  if (!res.ok) {
    const err = new Error(
      json?.message?.fa || json?.message?.en || json?.detail || `HTTP ${res.status}`
    );
    err.status = res.status;
    err.code = json?.error_code;
    throw err;
  }
  return json;
}

/** GET /auth/secure-token/methods — step-ups available to the signed-in user. */
export async function ussoSecureTokenMethods() {
  const json = await fetchJson('auth/secure-token/methods');
  return {
    passkey: Boolean(json?.passkey),
    otp: Array.isArray(json?.otp) ? json.otp : [],
    oauth: Array.isArray(json?.oauth) ? json.oauth : [],
  };
}

/** Passkey step-up: challenge → browser assertion → secure token. No captcha. */
export async function ussoSecureTokenWithPasskey() {
  const options = await fetchJson('auth/secure-token/passkey');
  const assertion = await getPasskeyAssertion(options);
  return fetchJson('auth/secure-token/passkey', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(assertion),
  });
}

/** Redirect to a forced fresh OAuth sign-in; comes back with a secure token. */
export function ussoSecureTokenOAuthUrl(provider, returnUrl) {
  const url = new URL(ussoOAuthAuthorizeUrl(provider, returnUrl));
  url.searchParams.set('step_up', 'true');
  return url.toString();
}

function otpMethodFor(type) {
  return type === 'email' ? 'email/otp' : 'phone/otp';
}

/**
 * Secure-session state for a page.
 *
 * `ready` is true while a valid secure token exists; `expiresAt` (ms) drives
 * the countdown. `runSecure(action)` runs a sensitive action and, if USSO says
 * the token is missing/expired, re-locks and remembers the action to retry
 * right after the next successful step-up.
 */
export function useSecureSession() {
  const [loading, setLoading] = useState(true);
  const [expiresAt, setExpiresAt] = useState(null);
  const [methods, setMethods] = useState({ passkey: false, otp: [], oauth: [] });
  const [now, setNow] = useState(() => Date.now());
  const [pending, setPending] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const status = await ussoProbeSecureToken();
      setExpiresAt(status?.valid && status?.exp ? status.exp * 1000 : null);
    } catch {
      setExpiresAt(null);
    }
  }, []);

  const loadMethods = useCallback(async () => {
    try {
      setMethods(await ussoSecureTokenMethods());
    } catch {
      setMethods({ passkey: false, otp: [], oauth: [] });
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await Promise.all([refresh(), loadMethods()]);
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refresh, loadMethods]);

  useEffect(() => {
    if (!expiresAt) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const remainingMs = expiresAt ? Math.max(0, expiresAt - now) : 0;
  const ready = Boolean(expiresAt) && remainingMs > 0;
  const expired = Boolean(expiresAt) && remainingMs === 0;

  const afterStepUp = useCallback(async () => {
    await refresh();
    const retry = pending;
    setPending(null);
    if (typeof retry === 'function') await retry();
  }, [refresh, pending]);

  const withPasskey = useCallback(async () => {
    await ussoSecureTokenWithPasskey();
    await afterStepUp();
  }, [afterStepUp]);

  const sendOtp = useCallback(
    ({ type, identifier, captchaPayload }) => ussoRequestOtp({ type, identifier, captchaPayload }),
    []
  );

  const verifyOtp = useCallback(
    async ({ type, identifier, code }) => {
      await ussoIssueSecureToken({
        type,
        identifier,
        method: otpMethodFor(type),
        secret: String(code || '').trim(),
      });
      await afterStepUp();
    },
    [afterStepUp]
  );

  const withOAuth = useCallback((provider) => {
    window.location.assign(ussoSecureTokenOAuthUrl(provider, window.location.href));
  }, []);

  const runSecure = useCallback(async (action) => {
    try {
      return await action();
    } catch (err) {
      if (isSecureTokenError(err)) {
        setExpiresAt(null);
        setPending(() => action);
        return undefined;
      }
      throw err;
    }
  }, []);

  return useMemo(
    () => ({
      loading,
      ready,
      expired,
      remainingMs,
      methods,
      passkeyAvailable: methods.passkey && isWebAuthnAvailable(),
      hasPendingAction: Boolean(pending),
      withPasskey,
      sendOtp,
      verifyOtp,
      withOAuth,
      runSecure,
      refresh,
      reloadMethods: loadMethods,
    }),
    [
      loading,
      ready,
      expired,
      remainingMs,
      methods,
      pending,
      withPasskey,
      sendOtp,
      verifyOtp,
      withOAuth,
      runSecure,
      refresh,
      loadMethods,
    ]
  );
}

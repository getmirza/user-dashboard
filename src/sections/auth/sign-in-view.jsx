'use client';

import { toast } from 'sonner';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter, useSearchParams } from 'src/routes/hooks';

import { onlyDigits, toEnglishDigits } from 'src/utils/digits';

import { CONFIG } from 'src/global-config';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { createHandoffGuard } from 'src/lib/usso/handoff-guard';
import { isWebAuthnAvailable, getPasskeyAssertion } from 'src/lib/usso/webauthn';
import {
  hasPasskeyOnDevice,
  markPasskeyOnDevice,
  clearPasskeyOnDevice,
} from 'src/lib/usso/passkey-hint';
import {
  ussoLogin,
  ussoLoginAttempt,
  ussoPublicConfig,
  ussoRequestLoginOtp,
  ussoPasskeyComplete,
  detectIdentifierType,
  ussoPasskeyChallenge,
  parseUssoPublicConfig,
  ussoOAuthAuthorizeUrl,
  ussoRedeemOAuthHandoff,
} from 'src/lib/usso/auth';

import { Logo } from 'src/components/logo';
import { Iconify } from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';
import { UssoAltcha } from 'src/components/usso-altcha/usso-altcha';

import { useAuthContext } from 'src/auth/hooks';
import { FormHead } from 'src/auth/components/form-head';
import { FormSocials } from 'src/auth/components/form-socials';
import { FormDivider } from 'src/auth/components/form-divider';
import { sanitizeRedirectUrl } from 'src/routes/utils/redirect';

// ----------------------------------------------------------------------
// This page is the login UI. USSO is only the auth backend:
// GET /tenants/config → which methods/providers the tenant supports.
// ----------------------------------------------------------------------

const IDENTIFIER_LABEL = {
  fa: {
    email: 'ایمیل',
    phone: 'موبایل',
    username: 'نام کاربری',
  },
  en: {
    email: 'Email',
    phone: 'Phone',
    username: 'Username',
  },
};

const COPY = {
  fa: {
    step1Title: 'ورود به حساب کاربری',
    step1Hint: 'روش‌های ورود از تنظیمات USSO این سامانه خوانده می‌شود.',
    step2Title: 'رمز عبور',
    step2Hint: 'رمز عبور حساب خود را وارد کنید.',
    password: 'رمز عبور',
    next: 'ادامه',
    back: 'بازگشت',
    submit: 'ورود',
    submitting: 'در حال ورود…',
    captchaRequired: 'ابتدا کپچا را تکمیل کنید',
    fieldsRequired: 'این فیلد الزامی است',
    success: 'ورود موفق',
    failed: 'ورود ناموفق',
    verificationHint: 'حساب نیاز به تکمیل دارد. با پشتیبانی تماس بگیرید.',
    orPassword: 'یا ورود با رمز',
    otp: 'کد یک‌بار مصرف',
    otpHint: 'کد ارسال‌شده را وارد کنید.',
    sendOtp: 'ارسال کد تأیید',
    resendOtp: 'ارسال مجدد کد',
    usePassword: 'ورود با رمز عبور',
    orContinueWith: 'یا ادامه با',
    telegramFailed: 'ورود با تلگرام انجام نشد',
    passkey: 'ورود با اثر انگشت',
    passkeyDeviceHint: 'Passkey روی این دستگاه فعال است — برای ورود اثر انگشت را تأیید کنید.',
    passkeyClickHint: 'روی دکمه بزنید تا پرامپت اثر انگشت باز شود.',
    passkeyFailed: 'ورود با Passkey ناموفق بود',
    passkeyUnavailable: 'این مرورگر از Passkey پشتیبانی نمی‌کند',
    passkeyPrompting: 'در انتظار تأیید اثر انگشت…',
    passkeyAvailable: 'می‌توانید با Passkey / اثر انگشت وارد شوید.',
    passkeyNotOnDevice: 'اثر انگشت شما روی این دستگاه فعال نیست',
    tooManyRequests: 'تعداد تلاش‌ها زیاد بود. کمی صبر کنید و دوباره امتحان کنید.',
    retryIn: (s) => `${s} ثانیه دیگر دوباره امتحان کنید.`,
    oauthErrors: {
      too_many_requests: 'تعداد تلاش‌ها زیاد بود. کمی صبر کنید و دوباره امتحان کنید.',
      oauth_cancelled: 'ورود لغو شد. دوباره تلاش کنید.',
      invalid_state: 'مهلت ورود تمام شد یا ورود دو بار شروع شد. دوباره تلاش کنید.',
      invalid_nonce: 'مهلت ورود تمام شد. دوباره تلاش کنید.',
      oauth_token_exchange_failed: 'ورود با این سرویس ناموفق بود. دوباره تلاش کنید.',
      default: 'ورود با این سرویس انجام نشد. دوباره تلاش کنید.',
    },
  },
  en: {
    step1Title: 'Sign in',
    step1Hint: 'Available methods come from this tenant’s USSO config.',
    step2Title: 'Password',
    step2Hint: 'Enter your account password.',
    password: 'Password',
    next: 'Continue',
    back: 'Back',
    submit: 'Sign in',
    submitting: 'Signing in…',
    captchaRequired: 'Complete the captcha first',
    fieldsRequired: 'This field is required',
    success: 'Signed in',
    failed: 'Sign in failed',
    verificationHint: 'Account needs completion. Contact support.',
    orPassword: 'or sign in with password',
    otp: 'One-time code',
    otpHint: 'Enter the code we sent you.',
    sendOtp: 'Send verification code',
    resendOtp: 'Resend code',
    usePassword: 'Sign in with password',
    orContinueWith: 'Or continue with',
    telegramFailed: 'Telegram sign-in failed',
    passkey: 'Sign in with fingerprint',
    passkeyDeviceHint: 'A passkey is set up on this device — confirm with fingerprint.',
    passkeyClickHint: 'Tap the button to open the fingerprint prompt.',
    passkeyFailed: 'Passkey sign-in failed',
    passkeyUnavailable: 'This browser does not support passkeys',
    passkeyPrompting: 'Waiting for fingerprint confirmation…',
    passkeyAvailable: 'You can sign in with a passkey / fingerprint.',
    passkeyNotOnDevice: 'Fingerprint is not enabled on this device',
    tooManyRequests: 'Too many attempts. Please wait a moment and try again.',
    retryIn: (s) => `Try again in ${s} seconds.`,
    oauthErrors: {
      too_many_requests: 'Too many attempts. Please wait a moment and try again.',
      oauth_cancelled: 'Sign-in was cancelled. Please try again.',
      invalid_state: 'Sign-in expired or was started twice. Please try again.',
      invalid_nonce: 'Sign-in expired. Please try again.',
      oauth_token_exchange_failed: 'Sign-in with this provider failed. Please try again.',
      default: 'Sign-in with this provider did not complete. Please try again.',
    },
  },
};

function identifierFieldLabel(identifiers, lang) {
  const names = IDENTIFIER_LABEL[lang] || IDENTIFIER_LABEL.fa;
  const parts = (identifiers || []).map((item) => names[item]).filter(Boolean);
  if (!parts.length) {
    return lang === 'fa' ? 'ایمیل / موبایل / نام کاربری' : 'Email / Phone / Username';
  }
  return parts.join(' / ');
}

function oauthReturnUrl(returnTo) {
  const next = new URL('/auth/sign-in/', window.location.origin);
  if (returnTo) next.searchParams.set('returnTo', returnTo);
  return next.toString();
}

export function SignInView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const settings = useSettingsContext();
  const { checkUserSession } = useAuthContext();
  const handoffGuardRef = useRef(createHandoffGuard());

  const isFa = settings.state?.lang === 'fa' || settings.state?.direction === 'rtl';
  const lang = isFa ? 'fa' : 'en';
  const t = COPY[lang];

  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authMethod, setAuthMethod] = useState('password');
  const [identifierType, setIdentifierType] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaOk, setCaptchaOk] = useState(false);
  const [captchaPayload, setCaptchaPayload] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  // Seconds left before the user may retry after a 429 (0 = not limited).
  const [retryLeft, setRetryLeft] = useState(0);
  const [authConfig, setAuthConfig] = useState(() => parseUssoPublicConfig(null));
  const [webauthnOk, setWebauthnOk] = useState(false);
  const [passkeyPrompting, setPasskeyPrompting] = useState(false);
  const passkeyFlowRef = useRef(false);
  const autoPasskeyTriedRef = useRef(false);
  const pendingWebAuthnAbortRef = useRef(null);

  const returnTo = useMemo(() => {
    const explicit = searchParams.get('returnTo') || searchParams.get('redirect_to');
    return sanitizeRedirectUrl(explicit, paths.dashboard.root);
  }, [searchParams]);

  const socialProviders = authConfig.socialProviders;
  const canPassword = authConfig.canPassword;
  const canPhoneOtp = authConfig.canPhoneOtp;
  const identifierLabel = identifierFieldLabel(authConfig.identifiers, lang);

  const onCaptchaStateChange = useCallback((ev) => {
    const state = ev?.detail?.state;
    const raw = ev?.detail?.payload || '';
    const payload = typeof raw === 'string' && raw.length > 20 && raw !== 'true' ? raw : '';
    const ok = state === 'verified' && Boolean(payload);
    setCaptchaOk(ok);
    setCaptchaPayload(ok ? payload : '');
    if (ok) setError('');
  }, []);

  useEffect(() => {
    setWebauthnOk(isWebAuthnAvailable());
  }, []);

  const abortPendingWebAuthn = useCallback(() => {
    const controller = pendingWebAuthnAbortRef.current;
    pendingWebAuthnAbortRef.current = null;
    try {
      controller?.abort?.();
    } catch {
      /* ignore */
    }
  }, []);

  const finishPasskeyLogin = useCallback(async () => {
    markPasskeyOnDevice();
    await checkUserSession?.();
    toast.success(t.success);
    if (returnTo.startsWith('http://') || returnTo.startsWith('https://')) {
      window.location.href = returnTo;
    } else {
      router.replace(returnTo);
    }
  }, [checkUserSession, router, returnTo, t.success]);

  /** Challenge from backend → browser get() (fingerprint). Same path as the button. */
  const runPasskeyLogin = useCallback(
    async ({ quiet = false, challenge: existingChallenge = null } = {}) => {
      if (!isWebAuthnAvailable()) {
        if (!quiet) setError(t.passkeyUnavailable);
        return false;
      }
      if (passkeyFlowRef.current) return false;

      abortPendingWebAuthn();
      await new Promise((resolve) => setTimeout(resolve, 30));

      passkeyFlowRef.current = true;
      setPasskeyPrompting(true);
      setSubmitting(true);
      if (!quiet) setError('');

      try {
        const challenge = existingChallenge || (await ussoPasskeyChallenge());
        const assertion = await getPasskeyAssertion(challenge);
        await ussoPasskeyComplete(assertion);
        await finishPasskeyLogin();
        return true;
      } catch (err) {
        const name = String(err?.name || '');
        const msg = String(err?.message || '');
        const cancelled =
          name === 'NotAllowedError' ||
          name === 'AbortError' ||
          /abort|cancel|denied|not allowed|timed out|already pending/i.test(msg);
        const missingOnServer =
          err?.code === 'passkey_not_found' ||
          /passkey.?not.?found|not registered|این پس‌کلید ثبت نشده/i.test(msg);

        // Any failed attempt (cancel, missing credential, server error) clears the
        // local hint so we do not auto-prompt fingerprint on the next visit.
        clearPasskeyOnDevice();

        if (quiet && cancelled) {
          /* stay quiet — visitor cancelled or has no local passkey */
        } else if (missingOnServer) {
          if (!quiet) setError(err?.message || t.passkeyFailed);
        } else if (!quiet || !cancelled) {
          setError(err?.message || t.passkeyFailed);
        }
        return false;
      } finally {
        passkeyFlowRef.current = false;
        setPasskeyPrompting(false);
        setSubmitting(false);
      }
    },
    [abortPendingWebAuthn, finishPasskeyLogin, t.passkeyFailed, t.passkeyUnavailable]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const config = await ussoPublicConfig();
      if (cancelled || !config) return;
      setAuthConfig(parseUssoPublicConfig(config));
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (retryLeft <= 0) return undefined;
    const timer = window.setTimeout(() => setRetryLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [retryLeft]);

  const showRequestError = useCallback(
    (err, fallback) => {
      if (err?.status === 429) {
        setError(t.tooManyRequests);
        setRetryLeft(err.retryAfter || 60);
        return;
      }
      setError(err?.message || fallback);
    },
    [t.tooManyRequests]
  );

  useEffect(() => {
    const authError = searchParams.get('auth_error');
    if (!authError) return;
    setError(t.oauthErrors[authError] || t.oauthErrors.default);
    const retryAfter = Number(searchParams.get('retry_after'));
    if (Number.isFinite(retryAfter) && retryAfter > 0) setRetryLeft(retryAfter);
    const clean = new URLSearchParams();
    if (searchParams.get('returnTo')) clean.set('returnTo', searchParams.get('returnTo'));
    const query = clean.toString();
    router.replace(query ? `${paths.auth.signIn}?${query}` : paths.auth.signIn);
  }, [router, searchParams, t.oauthErrors]);

  useEffect(() => {
    const handoffCode = searchParams.get('oauth_handoff');
    const tokenFromQuery =
      searchParams.get('access_token') || searchParams.get('token') || searchParams.get('jwt');
    if (!handoffCode && !tokenFromQuery) return;
    // Handoff codes are single-use: a re-run of this effect must not redeem again.
    if (handoffCode && !handoffGuardRef.current.claim(handoffCode)) return;

    (async () => {
      try {
        if (handoffCode) await ussoRedeemOAuthHandoff(handoffCode);
        await checkUserSession?.();
        toast.success(t.success);
        if (returnTo.startsWith('http://') || returnTo.startsWith('https://')) {
          window.location.href = returnTo;
        } else {
          router.replace(returnTo);
        }
      } catch (err) {
        showRequestError(err, t.failed);
        const clean = new URLSearchParams();
        if (returnTo) clean.set('returnTo', returnTo);
        router.replace(`${paths.auth.signIn}?${clean.toString()}`);
      }
    })();
  }, [checkUserSession, router, returnTo, searchParams, showRequestError, t.failed, t.success]);

  // Auto fingerprint only when this browser previously completed a passkey login
  // (localStorage hint). Never prompt cold visitors.
  useEffect(() => {
    const tokenFromQuery =
      searchParams.get('access_token') || searchParams.get('token') || searchParams.get('jwt');
    if (tokenFromQuery) return undefined;
    if (!webauthnOk || step !== 1) return undefined;
    if (autoPasskeyTriedRef.current) return undefined;
    if (!hasPasskeyOnDevice()) return undefined;

    autoPasskeyTriedRef.current = true;
    let cancelled = false;

    (async () => {
      try {
        const challenge = await ussoPasskeyChallenge();
        if (cancelled) return;
        await runPasskeyLogin({ quiet: true, challenge });
      } catch {
        if (!cancelled) {
          clearPasskeyOnDevice();
        }
      }
    })();

    return () => {
      cancelled = true;
      abortPendingWebAuthn();
    };
  }, [webauthnOk, step, searchParams, runPasskeyLogin, abortPendingWebAuthn]);

  const startOAuth = (provider) => {
    if (retryLeft > 0) return;
    window.location.href = ussoOAuthAuthorizeUrl(provider, oauthReturnUrl(returnTo));
  };

  const startPasskey = async () => {
    // Manual click is always allowed when WebAuthn exists; localStorage only
    // gates the automatic fingerprint prompt on page load.
    if (!webauthnOk) {
      toast.error(t.passkeyUnavailable);
      return;
    }
    await runPasskeyLogin({ quiet: false });
  };

  const loginActions = (primaryLabel, { disabled = false } = {}) => (
    <Stack direction="row" spacing={1} alignItems="stretch" sx={{ width: 1 }}>
      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={disabled || submitting || retryLeft > 0}
        sx={{ flex: 1 }}
      >
        {submitting && step === 2 ? t.submitting : primaryLabel}
      </Button>
      <Button
        type="button"
        variant="contained"
        size="large"
        aria-label={t.passkey}
        disabled={submitting || passkeyPrompting}
        onClick={startPasskey}
        sx={{
          minWidth: 48,
          width: 48,
          px: 0,
          flexShrink: 0,
        }}
      >
        <Iconify icon="arcticons:fingerprint" width={22} />
      </Button>
    </Stack>
  );

  const startProvider = (provider) => {
    // Same-tab OAuth redirect for every social provider (Google, Telegram, …).
    // Telegram previously used the JS Login SDK popup; USSO prefers
    // GET /auth/oauth/{provider}/authorize (same path as Google).
    startOAuth(provider);
  };

  const requestOtp = async (type = identifierType) => {
    await ussoRequestLoginOtp({
      identifier: identifier.trim(),
      type,
      captchaPayload,
    });
    setOtpSent(true);
  };

  const goStep2 = async (event) => {
    event.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError(t.fieldsRequired);
      return;
    }
    if (!captchaOk || !captchaPayload) {
      setError(t.captchaRequired);
      return;
    }
    setSubmitting(true);
    try {
      const detectedType = detectIdentifierType(identifier, authConfig.identifierPatterns);
      const attempt = await ussoLoginAttempt({
        identifier: identifier.trim(),
        type: detectedType,
        captchaPayload,
      });
      const type = attempt.identifierType || detectedType;
      setIdentifierType(type);
      setAuthMethod(type === 'phone' ? 'otp' : 'password');
      setOtpSent(false);
      if (type === 'phone') {
        if (!canPhoneOtp) throw new Error('ورود با کد یک‌بار مصرف برای این سامانه فعال نیست');
        await requestOtp(type);
      }
      setStep(2);
    } catch (err) {
      setError(err?.message || t.failed);
    } finally {
      setSubmitting(false);
    }
  };

  const onLogin = async (event) => {
    event.preventDefault();
    setError('');
    const secret = authMethod === 'otp' ? otpCode : password;
    if (!secret) {
      setError(t.fieldsRequired);
      return;
    }
    if (!captchaOk || !captchaPayload) {
      setError(t.captchaRequired);
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      await ussoLogin({
        identifier: identifier.trim(),
        type: identifierType,
        password: secret,
        method:
          authMethod === 'otp'
            ? identifierType === 'email'
              ? 'email/otp'
              : 'phone/otp'
            : 'password',
        captchaPayload,
      });
      await checkUserSession?.();
      toast.success(t.success);
      if (returnTo.startsWith('http://') || returnTo.startsWith('https://')) {
        window.location.href = returnTo;
      } else {
        router.replace(returnTo);
      }
    } catch (err) {
      showRequestError(err, err?.code === 'verification_required' ? t.verificationHint : t.failed);
      setCaptchaOk(false);
      setCaptchaPayload('');
      setStep(1);
      setOtpSent(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={(theme) => ({
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        px: 2,
        py: 6,
        position: 'relative',
        backgroundImage: `radial-gradient(ellipse at top, ${theme.vars.palette.primary.lighter}55 0%, transparent 55%)`,
      })}
    >
      <Box sx={{ position: 'absolute', top: 16, insetInlineEnd: 16 }}>
        <DirectionToggle />
      </Box>

      <Stack spacing={1.5} alignItems="center">
        <Logo isSingle href="/" sx={{ width: 56, height: 56 }} />
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {CONFIG.appName}
        </Typography>
      </Stack>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          width: 1,
          maxWidth: 420,
          borderRadius: 2.5,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <form onSubmit={step === 1 ? goStep2 : onLogin}>
          <Stack spacing={1.75}>
            <FormHead
              sx={{ mb: 0 }}
              title={step === 1 ? t.step1Title : t.step2Title}
              description={step === 1 ? t.step1Hint : t.step2Hint}
            />

            {error ? (
              <Alert severity={retryLeft > 0 ? 'warning' : 'error'} role="alert">
                {error}
                {retryLeft > 0 ? ` ${t.retryIn(retryLeft)}` : null}
              </Alert>
            ) : null}

            {step === 1 && socialProviders.length ? (
              <FormSocials
                lang={lang}
                providers={socialProviders}
                onProvider={startProvider}
                disabled={retryLeft > 0}
              />
            ) : null}

            {step === 1 && canPassword && socialProviders.length ? (
              <FormDivider label={t.orPassword} />
            ) : null}

            {step === 1 && canPassword ? (
              <>
                <TextField
                  label={identifierLabel}
                  value={identifier}
                  onChange={(e) => setIdentifier(toEnglishDigits(e.target.value))}
                  fullWidth
                  autoComplete="username webauthn"
                  autoFocus={!socialProviders.length && !webauthnOk}
                />
                <UssoAltcha language={lang} onStateChange={onCaptchaStateChange} />
                {loginActions(t.next)}
              </>
            ) : null}

            {step === 2 ? (
              <>
                <Button
                  color="inherit"
                  size="small"
                  variant="text"
                  onClick={() => setStep(1)}
                  disabled={submitting}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {t.back}
                </Button>
                <Typography variant="body2" color="text.secondary">
                  {identifier}
                </Typography>
                {authMethod === 'otp' ? (
                  <>
                    <Typography variant="body2" color="text.secondary">
                      {t.otpHint}
                    </Typography>
                    <TextField
                      label={t.otp}
                      value={otpCode}
                      onChange={(e) => setOtpCode(onlyDigits(e.target.value, 6))}
                      fullWidth
                      autoFocus
                      inputMode="numeric"
                      autoComplete="one-time-code"
                    />
                    <Button
                      type="button"
                      variant="text"
                      onClick={async () => {
                        try {
                          setSubmitting(true);
                          await requestOtp(identifierType);
                        } catch (err) {
                          setError(err?.message || t.failed);
                        } finally {
                          setSubmitting(false);
                        }
                      }}
                      disabled={submitting || !captchaOk}
                    >
                      {otpSent ? t.resendOtp : t.sendOtp}
                    </Button>
                  </>
                ) : (
                  <TextField
                    label={t.password}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPassword ? 'text' : 'password'}
                    fullWidth
                    autoFocus
                    autoComplete="current-password"
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              edge="end"
                              onClick={() => setShowPassword((v) => v !== true)}
                              aria-label="toggle password"
                            >
                              <Iconify
                                icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                              />
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                )}
                {identifierType === 'email' && authConfig.methods.includes('email/otp') ? (
                  <Button
                    type="button"
                    variant="text"
                    onClick={async () => {
                      try {
                        setSubmitting(true);
                        await requestOtp('email');
                        setAuthMethod('otp');
                      } catch (err) {
                        setError(err?.message || t.failed);
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                    disabled={submitting || !captchaOk}
                  >
                    {t.otp}
                  </Button>
                ) : null}
                {identifierType === 'phone' && authMethod === 'otp' && canPassword ? (
                  <Button type="button" variant="text" onClick={() => setAuthMethod('password')}>
                    {t.usePassword}
                  </Button>
                ) : null}
                {loginActions(t.submit)}
              </>
            ) : null}
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}

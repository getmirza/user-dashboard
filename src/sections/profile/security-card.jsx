'use client';

import PropTypes from 'prop-types';
import { toast } from 'sonner';
import { useMemo, useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { ussoLogout } from 'src/lib/usso/auth';
import { isWebAuthnAvailable } from 'src/lib/usso/webauthn';
import {
  ussoSetPassword,
  ussoRequestOtp,
  ussoAddIdentifier,
  ussoListPasskeys,
  ussoRegisterPasskey,
  ussoDeleteCredential,
  ussoListMyIdentifiers,
  pickStepUpIdentifier,
  ussoIssueSecureToken,
  ussoProbeSecureToken,
  isSecureTokenError,
} from 'src/lib/usso/security';

import { Iconify } from 'src/components/iconify';
import { UssoAltcha } from 'src/components/usso-altcha/usso-altcha';

import { useAuthContext } from 'src/auth/hooks';
import { markPasskeyOnDevice } from 'src/lib/usso/passkey-hint';

// ----------------------------------------------------------------------

function resolveUserId(user) {
  return user?.uid || user?.user_id || user?.sub || null;
}

export function ProfileSecurityCard({ profile, user }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'en' ? 'en' : 'fa';
  const router = useRouter();
  const { checkUserSession } = useAuthContext();

  const userId = resolveUserId(user);
  const webauthnOk = isWebAuthnAvailable();

  const [identifiers, setIdentifiers] = useState([]);
  const [loadingIdentifiers, setLoadingIdentifiers] = useState(true);

  const stepUp = useMemo(
    () => pickStepUpIdentifier(user, profile, identifiers),
    [user, profile, identifiers]
  );

  const [captchaOk, setCaptchaOk] = useState(false);
  const [captchaPayload, setCaptchaPayload] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [secureReady, setSecureReady] = useState(false);
  const [stepUpOpen, setStepUpOpen] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const pendingRetryRef = useRef(null);

  const canUseSensitiveActions = Boolean(stepUp) && !loadingIdentifiers;

  const [contactType, setContactType] = useState('phone');
  const [contactValue, setContactValue] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [passkeys, setPasskeys] = useState([]);
  const [loadingPasskeys, setLoadingPasskeys] = useState(true);

  const loadIdentifiers = useCallback(async () => {
    if (!userId) {
      setIdentifiers([]);
      setLoadingIdentifiers(false);
      return;
    }
    setLoadingIdentifiers(true);
    try {
      const items = await ussoListMyIdentifiers(userId);
      setIdentifiers(items);
    } catch {
      setIdentifiers([]);
    } finally {
      setLoadingIdentifiers(false);
    }
  }, [userId]);

  const loadPasskeys = useCallback(async () => {
    setLoadingPasskeys(true);
    try {
      const data = await ussoListPasskeys();
      setPasskeys(data.items);
    } catch {
      setPasskeys([]);
    } finally {
      setLoadingPasskeys(false);
    }
  }, []);

  useEffect(() => {
    loadIdentifiers();
    loadPasskeys();
  }, [loadIdentifiers, loadPasskeys]);

  // Probe once per step-up target, debounced. Parent re-renders often recreate
  // the `user` object, so depend on primitives — not the stepUp object identity.
  const stepUpType = stepUp?.type || '';
  const stepUpIdentifier = stepUp?.identifier || '';

  useEffect(() => {
    if (!stepUpType || !stepUpIdentifier || loadingIdentifiers) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const status = await ussoProbeSecureToken();
        if (!cancelled && status?.valid) {
          setSecureReady(true);
          setStepUpOpen(false);
        }
      } catch {
        /* no secure session yet */
      }
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [stepUpType, stepUpIdentifier, loadingIdentifiers]);

  const openStepUp = useCallback((retryFn = null) => {
    pendingRetryRef.current = retryFn;
    setSecureReady(false);
    setStepUpOpen(true);
  }, []);

  const finishSecureStepUp = useCallback(async () => {
    setSecureReady(true);
    setStepUpOpen(false);
    setError('');
    const retry = pendingRetryRef.current;
    pendingRetryRef.current = null;
    if (typeof retry === 'function') {
      await retry();
    }
  }, []);

  const handleSecureTokenError = useCallback(
    (err, retryFn) => {
      if (!isSecureTokenError(err)) return false;
      openStepUp(retryFn);
      setError(t('profile.security.secureStepUpRequired'));
      return true;
    },
    [openStepUp, t]
  );

  const onCaptchaStateChange = useCallback((ev) => {
    const state = ev?.detail?.state;
    const raw = ev?.detail?.payload || '';
    const payload =
      typeof raw === 'string' && raw.length > 20 && raw !== 'true' ? raw : '';
    const ok = state === 'verified' && Boolean(payload);
    setCaptchaOk(ok);
    setCaptchaPayload(ok ? payload : '');
    if (ok) setError('');
  }, []);

  const channelLabel =
    stepUp?.label === 'email' ? t('profile.security.channelEmail') : t('profile.security.channelPhone');

  const addContact = async () => {
    setError('');
    const value = contactValue.trim();
    if (!userId) {
      setError(t('profile.security.noUser'));
      return;
    }
    if (!value) {
      setError(t('profile.security.contactRequired'));
      return;
    }
    setBusy('contact');
    try {
      await ussoAddIdentifier(userId, { type: contactType, identifier: value });
      toast.success(t('profile.security.contactAdded'));
      await loadIdentifiers();
      await checkUserSession?.();
      // OTP was already sent by USSO on create — jump to verify step.
      setOtpSent(true);
      setOtpCode('');
    } catch (err) {
      setError(err?.message || t('profile.security.contactFailed'));
    } finally {
      setBusy('');
    }
  };

  const sendOtp = async () => {
    setError('');
    if (!stepUp) {
      setError(t('profile.security.noStepUp'));
      return;
    }
    if (!captchaOk || !captchaPayload) {
      setError(t('profile.security.captchaRequired'));
      return;
    }
    setBusy('otp');
    try {
      await ussoRequestOtp({
        type: stepUp.type,
        identifier: stepUp.identifier,
        captchaPayload,
      });
      setOtpSent(true);
      toast.success(t('profile.security.otpSent', { channel: channelLabel }));
    } catch (err) {
      setError(err?.message || t('profile.security.otpFailed'));
      setCaptchaOk(false);
      setCaptchaPayload('');
    } finally {
      setBusy('');
    }
  };

  const verifyOtp = async () => {
    setError('');
    if (!stepUp || !otpCode.trim()) {
      setError(t('profile.security.otpRequired'));
      return;
    }
    setBusy('verify');
    try {
      await ussoIssueSecureToken({
        type: stepUp.type,
        identifier: stepUp.identifier,
        method: stepUp.method,
        secret: otpCode.trim(),
      });
      toast.success(t('profile.security.verified'));
    } catch (err) {
      setError(err?.message || t('profile.security.verifyFailed'));
      setBusy('');
      return;
    }
    setBusy('');
    await finishSecureStepUp();
  };

  const changePassword = async () => {
    setError('');
    if (!canUseSensitiveActions) {
      setError(t('profile.security.noStepUp'));
      return;
    }
    if (!newPassword || newPassword.length < 8) {
      setError(t('profile.security.passwordPolicy'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('profile.security.passwordMismatch'));
      return;
    }
    setBusy('password');
    try {
      await ussoSetPassword({ newPassword });
      toast.success(t('profile.security.passwordChanged'));
      await ussoLogout();
      await checkUserSession?.();
      router.replace(`${paths.auth.signIn}?returnTo=${encodeURIComponent(paths.dashboard.profile)}`);
    } catch (err) {
      if (handleSecureTokenError(err, changePassword)) return;
      setError(err?.message || t('profile.security.passwordFailed'));
    } finally {
      setBusy('');
    }
  };

  const addPasskey = async () => {
    setError('');
    if (!canUseSensitiveActions) {
      setError(t('profile.security.noStepUp'));
      return;
    }
    if (!webauthnOk) {
      setError(t('profile.security.webauthnUnavailable'));
      return;
    }
    setBusy('passkey');
    try {
      await ussoRegisterPasskey();
      markPasskeyOnDevice();
      toast.success(t('profile.security.passkeyAdded'));
      await loadPasskeys();
    } catch (err) {
      if (handleSecureTokenError(err, addPasskey)) return;
      setError(err?.message || t('profile.security.passkeyFailed'));
    } finally {
      setBusy('');
    }
  };

  const removePasskey = async (uid) => {
    setError('');
    if (!canUseSensitiveActions) {
      setError(t('profile.security.noStepUp'));
      return;
    }
    const retryRemove = () => removePasskey(uid);
    setBusy(`delete:${uid}`);
    try {
      await ussoDeleteCredential(uid);
      toast.success(t('profile.security.passkeyRemoved'));
      await loadPasskeys();
    } catch (err) {
      if (handleSecureTokenError(err, retryRemove)) return;
      setError(err?.message || t('profile.security.passkeyRemoveFailed'));
    } finally {
      setBusy('');
    }
  };

  return (
    <Card sx={{ p: 3 }}>
      <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
        {t('profile.security.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('profile.security.subtitle')}
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {loadingIdentifiers ? (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <CircularProgress size={16} />
          <Typography variant="body2" color="text.secondary">
            {t('profile.loading')}
          </Typography>
        </Stack>
      ) : null}

      {!loadingIdentifiers && !stepUp ? (
        <Stack spacing={2} sx={{ mb: 3 }}>
          <Alert severity="info">{t('profile.security.bootstrapHint')}</Alert>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              select
              size="small"
              label={t('profile.security.contactType')}
              value={contactType}
              onChange={(e) => setContactType(e.target.value)}
              sx={{ minWidth: 140 }}
              disabled={Boolean(busy)}
            >
              <MenuItem value="phone">{t('profile.security.channelPhone')}</MenuItem>
              <MenuItem value="email">{t('profile.security.channelEmail')}</MenuItem>
            </TextField>
            <TextField
              size="small"
              fullWidth
              label={
                contactType === 'email'
                  ? t('profile.security.contactEmail')
                  : t('profile.security.contactPhone')
              }
              value={contactValue}
              onChange={(e) => setContactValue(e.target.value)}
              disabled={Boolean(busy)}
              placeholder={contactType === 'email' ? 'name@example.com' : '09xxxxxxxxx'}
            />
            <Button
              variant="contained"
              size="small"
              disabled={Boolean(busy) || !contactValue.trim()}
              onClick={addContact}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {busy === 'contact' ? t('actions.saving') : t('profile.security.addContact')}
            </Button>
          </Stack>
        </Stack>
      ) : null}

      {!loadingIdentifiers && stepUp ? (
        <Stack spacing={2} sx={{ mb: 3 }}>
          {secureReady ? (
            <Alert severity="success">{t('profile.security.verifiedHint')}</Alert>
          ) : null}

          {stepUpOpen ? (
            <>
              <Alert severity="info">
                {t('profile.security.stepUpHint', {
                  channel: channelLabel,
                  target: stepUp.identifier,
                })}
              </Alert>
              <UssoAltcha language={lang} onStateChange={onCaptchaStateChange} />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="flex-start">
                <Button
                  variant="outlined"
                  size="small"
                  disabled={Boolean(busy) || !captchaOk}
                  onClick={sendOtp}
                  startIcon={
                    busy === 'otp' ? <CircularProgress size={14} color="inherit" /> : null
                  }
                >
                  {otpSent ? t('profile.security.resendOtp') : t('profile.security.sendOtp')}
                </Button>
              </Stack>
              {otpSent ? (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="flex-start">
                  <TextField
                    label={t('profile.security.otpCode')}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    size="small"
                    autoComplete="one-time-code"
                    sx={{ minWidth: 180 }}
                  />
                  <Button
                    variant="contained"
                    size="small"
                    disabled={Boolean(busy) || !otpCode.trim()}
                    onClick={verifyOtp}
                  >
                    {busy === 'verify' ? t('actions.saving') : t('profile.security.verifyOtp')}
                  </Button>
                </Stack>
              ) : null}
            </>
          ) : null}

          {secureReady && !stepUpOpen ? (
            <Button
              size="small"
              variant="text"
              onClick={() => openStepUp(null)}
              sx={{ alignSelf: 'flex-start' }}
            >
              {t('profile.security.reverify')}
            </Button>
          ) : null}
        </Stack>
      ) : null}

      <Divider sx={{ mb: 3 }} />

      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        {t('profile.security.passwordTitle')}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        {t('profile.security.passwordHint')}
      </Typography>
      <Stack spacing={2} sx={{ mb: 3 }}>
        <TextField
          label={t('profile.security.newPassword')}
          type={showPassword ? 'text' : 'password'}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          size="small"
          fullWidth
          disabled={!canUseSensitiveActions || Boolean(busy)}
          autoComplete="new-password"
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setShowPassword((v) => !v)}
                  edge="end"
                  aria-label="toggle password"
                >
                  <Iconify icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <TextField
          label={t('profile.security.confirmPassword')}
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          size="small"
          fullWidth
          disabled={!canUseSensitiveActions || Boolean(busy)}
          autoComplete="new-password"
        />
        <Button
          variant="contained"
          size="small"
          disabled={!canUseSensitiveActions || Boolean(busy)}
          onClick={changePassword}
          sx={{ alignSelf: 'flex-start' }}
        >
          {busy === 'password' ? t('actions.saving') : t('profile.security.changePassword')}
        </Button>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{ mb: 1 }}
      >
        <Typography variant="subtitle2">{t('profile.security.passkeyTitle')}</Typography>
        <Button
          size="small"
          variant="outlined"
          disabled={!canUseSensitiveActions || Boolean(busy) || !webauthnOk}
          onClick={addPasskey}
          startIcon={<Iconify icon="solar:key-bold-duotone" width={16} />}
        >
          {busy === 'passkey' ? t('actions.saving') : t('profile.security.addPasskey')}
        </Button>
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        {t('profile.security.passkeyHint')}
      </Typography>

      {!webauthnOk ? (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t('profile.security.webauthnUnavailable')}
        </Alert>
      ) : null}

      <Stack spacing={1.5} divider={<Divider flexItem />}>
        {loadingPasskeys ? (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 1 }}>
            <CircularProgress size={16} />
            <Typography variant="body2" color="text.secondary">
              {t('profile.loading')}
            </Typography>
          </Stack>
        ) : null}

        {!loadingPasskeys && passkeys.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t('profile.security.noPasskeys')}
          </Typography>
        ) : null}

        {!loadingPasskeys
          ? passkeys.map((item) => (
              <Stack
                key={item.uid}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{ py: 0.5 }}
              >
                <Iconify icon="solar:key-bold-duotone" width={22} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={500} noWrap>
                    {item.label || item.meta_data?.credential_id || item.uid}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.method || 'webauthn'}
                  </Typography>
                </Box>
                <IconButton
                  size="small"
                  color="error"
                  disabled={!canUseSensitiveActions || Boolean(busy)}
                  onClick={() => removePasskey(item.uid)}
                  aria-label="remove passkey"
                >
                  {busy === `delete:${item.uid}` ? (
                    <CircularProgress size={14} />
                  ) : (
                    <Iconify icon="solar:trash-bin-trash-bold" width={18} />
                  )}
                </IconButton>
              </Stack>
            ))
          : null}
      </Stack>
    </Card>
  );
}

ProfileSecurityCard.propTypes = {
  profile: PropTypes.object,
  user: PropTypes.object,
};

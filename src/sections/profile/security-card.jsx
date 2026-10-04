'use client';

import { toast } from 'sonner';
import PropTypes from 'prop-types';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Select from '@mui/material/Select';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import IconButton from '@mui/material/IconButton';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { ussoLogout } from 'src/lib/usso/auth';
import { isWebAuthnAvailable } from 'src/lib/usso/webauthn';
import { markPasskeyOnDevice } from 'src/lib/usso/passkey-hint';
import {
  ussoRequestOtp,
  ussoListApiKeys,
  ussoSetPassword,
  ussoCreateApiKey,
  ussoDeleteApiKey,
  ussoListPasskeys,
  ussoAddIdentifier,
  isSecureTokenError,
  ussoRegisterPasskey,
  ussoDeleteCredential,
  ussoIssueSecureToken,
  ussoProbeSecureToken,
  pickStepUpIdentifier,
  ussoListMyIdentifiers,
  ussoListGrantableApiKeyScopes,
} from 'src/lib/usso/security';

import { Iconify } from 'src/components/iconify';
import { UssoAltcha } from 'src/components/usso-altcha/usso-altcha';

import { useAuthContext } from 'src/auth/hooks';

import { ApiKeyTester } from './api-key-tester';

// ----------------------------------------------------------------------

// Scope strings contain ':' (i18next's namespace separator), so map them to
// plain translation keys instead of using the scope as a key.
const SCOPE_LABEL_KEYS = {
  'create:ai/ai-toolkit/*': 'profile.security.scopeAiUse',
};

function resolveUserId(user) {
  return user?.uid || user?.user_id || user?.sub || null;
}

export function ProfileSecurityCard({ profile, user }) {
  const { t, currentLang } = useTranslate();
  const scopeLabel = (scope) =>
    SCOPE_LABEL_KEYS[scope] ? `${t(SCOPE_LABEL_KEYS[scope])} (${scope})` : scope;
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
  const [apiKeys, setApiKeys] = useState([]);
  const [loadingApiKeys, setLoadingApiKeys] = useState(true);
  const [apiKeyName, setApiKeyName] = useState('');
  const [apiKeyScopes, setApiKeyScopes] = useState([]);
  const [newApiKey, setNewApiKey] = useState(null);
  // Grantable scopes come from USSO (role scopes + tenant self-service scopes),
  // not from the session token, which carries no scopes for regular users.
  const [availableScopes, setAvailableScopes] = useState([]);
  const [loadingScopes, setLoadingScopes] = useState(true);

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

  const loadApiKeys = useCallback(async () => {
    setLoadingApiKeys(true);
    try {
      setApiKeys(await ussoListApiKeys());
    } catch (err) {
      setError(err?.message || t('profile.security.apiKeysLoadFailed'));
    } finally {
      setLoadingApiKeys(false);
    }
  }, [t]);

  const loadGrantableScopes = useCallback(async () => {
    setLoadingScopes(true);
    try {
      const { scopes, selfServiceScopes } = await ussoListGrantableApiKeyScopes();
      setAvailableScopes(scopes);
      setApiKeyScopes((current) =>
        current.length ? current : selfServiceScopes.filter((scope) => scopes.includes(scope))
      );
    } catch {
      setAvailableScopes([]);
    } finally {
      setLoadingScopes(false);
    }
  }, []);

  useEffect(() => {
    loadIdentifiers();
    loadPasskeys();
    loadApiKeys();
    loadGrantableScopes();
  }, [loadIdentifiers, loadPasskeys, loadApiKeys, loadGrantableScopes]);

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
    const payload = typeof raw === 'string' && raw.length > 20 && raw !== 'true' ? raw : '';
    const ok = state === 'verified' && Boolean(payload);
    setCaptchaOk(ok);
    setCaptchaPayload(ok ? payload : '');
    if (ok) setError('');
  }, []);

  const channelLabel =
    stepUp?.label === 'email'
      ? t('profile.security.channelEmail')
      : t('profile.security.channelPhone');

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
      router.replace(
        `${paths.auth.signIn}?returnTo=${encodeURIComponent(paths.dashboard.profile)}`
      );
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

  const createApiKey = async () => {
    setError('');
    setNewApiKey(null);
    if (!apiKeyName.trim()) {
      setError(t('profile.security.apiKeyNameRequired'));
      return;
    }
    if (apiKeyScopes.length === 0) {
      setError(t('profile.security.apiKeyScopeRequired'));
      return;
    }
    const retryCreate = () => createApiKey();
    setBusy('api-key-create');
    try {
      const result = await ussoCreateApiKey({ name: apiKeyName.trim(), scopes: apiKeyScopes });
      setNewApiKey(result?.data || result);
      setApiKeyName('');
      toast.success(t('profile.security.apiKeyCreated'));
      await loadApiKeys();
    } catch (err) {
      if (handleSecureTokenError(err, retryCreate)) return;
      setError(err?.message || t('profile.security.apiKeyCreateFailed'));
    } finally {
      setBusy('');
    }
  };

  const removeApiKey = async (uid) => {
    setError('');
    const retryDelete = () => removeApiKey(uid);
    setBusy(`api-key-delete:${uid}`);
    try {
      await ussoDeleteApiKey(uid);
      setNewApiKey(null);
      toast.success(t('profile.security.apiKeyDeleted'));
      await loadApiKeys();
    } catch (err) {
      if (handleSecureTokenError(err, retryDelete)) return;
      setError(err?.message || t('profile.security.apiKeyDeleteFailed'));
    } finally {
      setBusy('');
    }
  };

  const copyApiKey = async () => {
    if (!newApiKey?.api_key) return;
    try {
      await navigator.clipboard.writeText(newApiKey.api_key);
      toast.success(t('profile.security.apiKeyCopied'));
    } catch {
      setError(t('profile.security.apiKeyCopyFailed'));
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
                  startIcon={busy === 'otp' ? <CircularProgress size={14} color="inherit" /> : null}
                >
                  {otpSent ? t('profile.security.resendOtp') : t('profile.security.sendOtp')}
                </Button>
              </Stack>
              {otpSent ? (
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1.5}
                  alignItems="flex-start"
                >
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

      <Divider sx={{ my: 3 }} />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1}
        sx={{ mb: 1 }}
      >
        <Typography variant="subtitle2">{t('profile.security.apiKeysTitle')}</Typography>
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        {t('profile.security.apiKeysHint')}
      </Typography>
      <Typography variant="caption" component="div" color="text.secondary" sx={{ mb: 2 }}>
        <Box component="code" dir="ltr">
          base_url: {CONFIG.openaiApiBase} · x-api-key: &lt;your-api-key&gt;
        </Box>
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
        {[
          { label: t('profile.security.apiAiDocs'), base: CONFIG.toolkitUrl },
          { label: t('profile.security.apiShopDocs'), base: CONFIG.shopApiBase },
        ].map((item) => (
          <Button
            key={item.label}
            size="small"
            component="a"
            href={`${item.base.replace(/\/$/, '')}/docs`}
            target="_blank"
            rel="noopener noreferrer"
            endIcon={<Iconify icon="solar:arrow-up-right-bold" width={16} />}
          >
            {item.label}
          </Button>
        ))}
      </Stack>

      <Stack spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small"
          label={t('profile.security.apiKeyName')}
          value={apiKeyName}
          onChange={(event) => setApiKeyName(event.target.value)}
          disabled={Boolean(busy)}
        />
        <FormControl size="small" fullWidth>
          <InputLabel id="api-key-scopes-label">{t('profile.security.apiKeyScopes')}</InputLabel>
          <Select
            labelId="api-key-scopes-label"
            multiple
            value={apiKeyScopes}
            label={t('profile.security.apiKeyScopes')}
            onChange={(event) => setApiKeyScopes(event.target.value)}
            disabled={Boolean(busy) || availableScopes.length === 0}
            renderValue={(selected) => selected.map(scopeLabel).join(', ')}
          >
            {availableScopes.map((scope) => (
              <MenuItem key={scope} value={scope} dir="ltr">
                {scopeLabel(scope)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {!loadingScopes && availableScopes.length === 0 ? (
          <Alert severity="info">{t('profile.security.apiKeyNoScopes')}</Alert>
        ) : null}
        {!loadingIdentifiers && !stepUp ? (
          <Alert severity="info">{t('profile.security.apiKeyNeedsContact')}</Alert>
        ) : null}
        <Button
          variant="contained"
          size="small"
          disabled={!canUseSensitiveActions || Boolean(busy) || availableScopes.length === 0}
          onClick={createApiKey}
          startIcon={
            busy === 'api-key-create' ? <CircularProgress size={14} color="inherit" /> : null
          }
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('profile.security.createApiKey')}
        </Button>
      </Stack>

      {newApiKey?.api_key ? (
        <Alert
          severity="success"
          action={
            <Button color="inherit" size="small" onClick={copyApiKey}>
              {t('profile.security.copyApiKey')}
            </Button>
          }
          sx={{ mb: 2, overflowWrap: 'anywhere' }}
        >
          <Typography variant="body2">{t('profile.security.apiKeyShownOnce')}</Typography>
          <Box component="code" dir="ltr" sx={{ display: 'block', mt: 1 }}>
            {newApiKey.api_key}
          </Box>
        </Alert>
      ) : null}

      <ApiKeyTester key={newApiKey?.api_key || 'manual'} apiKey={newApiKey?.api_key || ''} />

      {loadingApiKeys ? (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 1 }}>
          <CircularProgress size={16} />
          <Typography variant="body2" color="text.secondary">
            {t('profile.loading')}
          </Typography>
        </Stack>
      ) : apiKeys.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('profile.security.noApiKeys')}
        </Typography>
      ) : (
        <Stack spacing={1.5} divider={<Divider flexItem />}>
          {apiKeys.map((item) => (
            <Stack key={item.uid} direction="row" alignItems="center" spacing={1.5}>
              <Iconify icon="solar:key-bold-duotone" width={22} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={500} noWrap>
                  {item.name || item.uid}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.api_key_pattern} · {item.usage_count || 0}{' '}
                  {t('profile.security.apiKeyUses')}
                </Typography>
              </Box>
              <IconButton
                size="small"
                color="error"
                disabled={!canUseSensitiveActions || Boolean(busy)}
                onClick={() => removeApiKey(item.uid)}
                aria-label={t('profile.security.deleteApiKey')}
              >
                {busy === `api-key-delete:${item.uid}` ? (
                  <CircularProgress size={14} />
                ) : (
                  <Iconify icon="solar:trash-bin-trash-bold" width={18} />
                )}
              </IconButton>
            </Stack>
          ))}
        </Stack>
      )}
    </Card>
  );
}

ProfileSecurityCard.propTypes = {
  profile: PropTypes.object,
  user: PropTypes.object,
};

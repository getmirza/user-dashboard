'use client';

import { toast } from 'sonner';
import PropTypes from 'prop-types';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Radio from '@mui/material/Radio';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { useSecureSession } from 'src/lib/usso/secure-session';
import {
  ussoListApiKeys,
  ussoCreateApiKey,
  ussoDeleteApiKey,
  ussoListGrantableApiKeyScopes,
} from 'src/lib/usso/security';

import { Iconify } from 'src/components/iconify';

import { SecureGate } from './secure-gate';
import { AccountShell } from './account-shell';
import { ApiKeyTester } from './api-key-tester';
import { ApiCodeSamples } from './api-code-samples';

// ----------------------------------------------------------------------
// API keys. Listing needs only the session; creating and revoking need a
// USSO secure token, so those controls stay locked until <SecureGate> is done.
// ----------------------------------------------------------------------

const SCOPE_LABEL_KEYS = {
  'create:ai/ai-toolkit/*': {
    label: 'account.apiKeys.scopeAiUse',
    hint: 'account.apiKeys.scopeAiUseHint',
  },
};

function CopyField({ label, hint, value }) {
  const { t } = useTranslate();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t('account.copied'));
    } catch {
      toast.error(t('account.copyFailed'));
    }
  };
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          px: 1.5,
          py: 0.75,
          borderRadius: 1,
          border: (theme) => `1px solid ${theme.vars?.palette.divider || theme.palette.divider}`,
          bgcolor: 'background.neutral',
        }}
      >
        <Box
          component="code"
          dir="ltr"
          sx={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            typography: 'body2',
            fontFamily: 'monospace',
          }}
        >
          {value}
        </Box>
        <IconButton size="small" onClick={copy} aria-label={t('account.copyLabel', { label })}>
          <Iconify icon="solar:copy-bold" width={18} />
        </IconButton>
      </Stack>
      {hint ? (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
          {hint}
        </Typography>
      ) : null}
    </Box>
  );
}

CopyField.propTypes = { label: PropTypes.string, hint: PropTypes.string, value: PropTypes.string };

function LockedButton({ locked, children, ...props }) {
  const { t } = useTranslate();
  const button = (
    <span>
      <Button {...props} disabled={locked || props.disabled}>
        {children}
      </Button>
    </span>
  );
  return locked ? <Tooltip title={t('account.secure.lockedTooltip')}>{button}</Tooltip> : button;
}

LockedButton.propTypes = {
  locked: PropTypes.bool,
  disabled: PropTypes.bool,
  children: PropTypes.node,
};

export function ApiKeysView() {
  const { t } = useTranslate();
  const secure = useSecureSession();
  const locked = !secure.ready;

  const [keys, setKeys] = useState([]);
  const [loadingKeys, setLoadingKeys] = useState(true);
  const [scopes, setScopes] = useState([]);
  const [selected, setSelected] = useState('');
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  const loadKeys = useCallback(async () => {
    setLoadingKeys(true);
    try {
      setKeys(await ussoListApiKeys());
    } catch (err) {
      setError(err?.message || t('account.apiKeys.loadFailed'));
    } finally {
      setLoadingKeys(false);
    }
  }, [t]);

  const loadScopes = useCallback(async () => {
    try {
      const result = await ussoListGrantableApiKeyScopes();
      setScopes(result.scopes);
      setSelected((current) => current || result.selfServiceScopes[0] || result.scopes[0] || '');
    } catch {
      setScopes([]);
    }
  }, []);

  useEffect(() => {
    loadKeys();
    loadScopes();
  }, [loadKeys, loadScopes]);

  useEffect(() => {
    if (locked) setCreating(false);
  }, [locked]);

  const create = () =>
    secure
      .runSecure(async () => {
        setError('');
        if (!name.trim()) {
          setError(t('account.apiKeys.nameRequired'));
          return;
        }
        setBusy('create');
        try {
          const result = await ussoCreateApiKey({ name: name.trim(), scopes: [selected] });
          setCreated({ ...(result?.data || result), name: name.trim() });
          setName('');
          setCreating(false);
          toast.success(t('account.apiKeys.created'));
          await loadKeys();
        } finally {
          setBusy('');
        }
      })
      .catch((err) => setError(err?.message || t('account.apiKeys.createFailed')));

  const revoke = (item) =>
    secure
      .runSecure(async () => {
        setError('');
        setBusy(`revoke:${item.uid}`);
        try {
          await ussoDeleteApiKey(item.uid);
          toast.success(t('account.apiKeys.revoked'));
          if (created?.uid === item.uid) setCreated(null);
          await loadKeys();
        } finally {
          setBusy('');
        }
      })
      .catch((err) => setError(err?.message || t('account.apiKeys.revokeFailed')));

  const scopeLabel = (scope) =>
    SCOPE_LABEL_KEYS[scope] ? t(SCOPE_LABEL_KEYS[scope].label) : scope;

  return (
    <AccountShell title={t('account.title')} subtitle={t('account.apiKeys.subtitle')}>
      <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="subtitle1">{t('account.apiKeys.connectTitle')}</Typography>
          <Button
            size="small"
            component="a"
            href={`${String(CONFIG.toolkitUrl || '').replace(/\/$/, '')}/docs`}
            target="_blank"
            rel="noopener noreferrer"
            endIcon={<Iconify icon="eva:external-link-fill" width={16} />}
          >
            {t('account.apiKeys.docs')}
          </Button>
        </Stack>
        <Stack spacing={2}>
          <CopyField
            label={t('account.apiKeys.baseApi')}
            hint={t('account.apiKeys.baseApiHint')}
            value={CONFIG.openaiApiBase}
          />
          <CopyField
            label={t('account.apiKeys.baseService')}
            hint={t('account.apiKeys.baseServiceHint')}
            value={CONFIG.toolkitUrl}
          />
          <Divider />
          <ApiCodeSamples baseUrl={CONFIG.openaiApiBase} />
        </Stack>
      </Card>

      <SecureGate secure={secure} purpose={t('account.apiKeys.purpose')} />

      <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ sm: 'center' }}
          spacing={1.5}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="subtitle1">{t('account.apiKeys.listTitle')}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t('account.apiKeys.listHint')}
            </Typography>
          </Box>
          <LockedButton
            locked={locked}
            variant="contained"
            disabled={creating || scopes.length === 0}
            onClick={() => {
              setCreated(null);
              setCreating(true);
            }}
            startIcon={<Iconify icon="mingcute:add-line" />}
          >
            {t('account.apiKeys.new')}
          </LockedButton>
        </Stack>

        {error ? (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        ) : null}

        {scopes.length === 0 && !loadingKeys ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            {t('account.apiKeys.noScopes')}
          </Alert>
        ) : null}

        {creating && !locked ? (
          <Box
            sx={{
              p: 2,
              mb: 2,
              borderRadius: 1.5,
              border: (theme) =>
                `1px solid ${theme.vars?.palette.primary.main || theme.palette.primary.main}`,
            }}
          >
            <Typography variant="subtitle2" sx={{ mb: 2 }}>
              {t('account.apiKeys.createTitle')}
            </Typography>
            <TextField
              size="small"
              fullWidth
              autoFocus
              label={t('account.apiKeys.name')}
              placeholder={t('account.apiKeys.namePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{ mb: 2 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
              {t('account.apiKeys.access')}
            </Typography>
            <Stack spacing={1} role="radiogroup" sx={{ mb: 2 }}>
              {scopes.map((scope) => (
                <Box
                  key={scope}
                  component="label"
                  sx={{
                    display: 'flex',
                    gap: 1,
                    p: 1.5,
                    borderRadius: 1,
                    cursor: 'pointer',
                    border: (theme) =>
                      `1px solid ${
                        selected === scope
                          ? theme.vars?.palette.primary.main || theme.palette.primary.main
                          : theme.vars?.palette.divider || theme.palette.divider
                      }`,
                  }}
                >
                  <Radio
                    size="small"
                    checked={selected === scope}
                    onChange={() => setSelected(scope)}
                    value={scope}
                  />
                  <Box>
                    <Typography variant="body2" fontWeight={500}>
                      {scopeLabel(scope)}
                    </Typography>
                    {SCOPE_LABEL_KEYS[scope] ? (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block' }}
                      >
                        {t(SCOPE_LABEL_KEYS[scope].hint)}
                      </Typography>
                    ) : null}
                    <Typography
                      variant="caption"
                      color="text.disabled"
                      dir="ltr"
                      sx={{ fontFamily: 'monospace' }}
                    >
                      {scope}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                onClick={create}
                disabled={busy === 'create' || !selected}
                startIcon={
                  busy === 'create' ? <CircularProgress size={16} color="inherit" /> : null
                }
              >
                {t('account.apiKeys.create')}
              </Button>
              <Button variant="outlined" onClick={() => setCreating(false)}>
                {t('actions.cancel')}
              </Button>
            </Stack>
          </Box>
        ) : null}

        {created?.api_key ? (
          <Alert
            severity="success"
            icon={<Iconify icon="solar:check-circle-bold" width={22} />}
            sx={{ mb: 2, '& .MuiAlert-message': { width: '100%', minWidth: 0 } }}
          >
            <Typography variant="subtitle2">
              {t('account.apiKeys.createdTitle', { name: created.name })}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              {t('account.apiKeys.shownOnce')}
            </Typography>
            <CopyField label={t('account.apiKeys.yourKey')} value={created.api_key} />
            <Box sx={{ mt: 2 }}>
              <ApiKeyTester key={created.api_key} apiKey={created.api_key} />
            </Box>
          </Alert>
        ) : null}

        {loadingKeys ? (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 2 }}>
            <CircularProgress size={16} />
            <Typography variant="body2" color="text.secondary">
              {t('profile.loading')}
            </Typography>
          </Stack>
        ) : keys.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            {t('account.apiKeys.empty')}
          </Typography>
        ) : (
          <Stack
            divider={<Divider flexItem />}
            sx={{
              borderRadius: 1,
              border: (theme) =>
                `1px solid ${theme.vars?.palette.divider || theme.palette.divider}`,
            }}
          >
            {keys.map((item) => (
              <Stack
                key={item.uid}
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{ px: 2, py: 1.5 }}
              >
                <Iconify
                  icon="ic:round-vpn-key"
                  width={22}
                  sx={{ color: 'text.secondary', flexShrink: 0 }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={500} noWrap>
                    {item.name || item.uid}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" component="div" noWrap>
                    <Box component="span" dir="ltr" sx={{ fontFamily: 'monospace' }}>
                      {String(item.api_key_pattern || '').slice(0, 14)}…
                    </Box>
                    {' · '}
                    {t('account.apiKeys.uses', { count: item.usage_count || 0 })}
                  </Typography>
                </Box>
                {(item.scopes || []).slice(0, 2).map((scope) => (
                  <Chip
                    key={scope}
                    size="small"
                    variant="soft"
                    color="info"
                    label={scopeLabel(scope)}
                    sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                  />
                ))}
                <LockedButton
                  locked={locked}
                  size="small"
                  color="error"
                  variant="text"
                  onClick={() => revoke(item)}
                  disabled={busy === `revoke:${item.uid}`}
                  aria-label={t('account.apiKeys.revokeLabel', { name: item.name || item.uid })}
                >
                  {busy === `revoke:${item.uid}` ? (
                    <CircularProgress size={14} />
                  ) : (
                    t('account.apiKeys.revoke')
                  )}
                </LockedButton>
              </Stack>
            ))}
          </Stack>
        )}
      </Card>
    </AccountShell>
  );
}

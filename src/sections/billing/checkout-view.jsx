'use client';

import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  qrImageUrl,
  getPurchase,
  isPaidStatus,
  startPurchase,
  verifyPurchase,
  isFailedStatus,
  latestCryptoTry,
  CRYPTO_NETWORKS,
  listPurchaseIpgs,
} from 'src/lib/shop/checkout';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

function readPurchaseId() {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get('purchase_id') || '';
}

function billingSuccessUrl(purchaseId) {
  const url = new URL(paths.dashboard.billing, window.location.origin);
  url.searchParams.set('from', 'shop');
  url.searchParams.set('status', 'success');
  if (purchaseId) url.searchParams.set('purchase_id', purchaseId);
  return url.toString();
}

// The gateway opened for the buyer without asking. Kept as its own step so a
// method-picker page can be put back in front of it later.
const AUTO_IPG = 'zibal';
const BOT_HOSTS = new Set(['t.me', 'telegram.me', 'ble.ir', 'bale.ai']);

function botReturnUrl(purchase) {
  try {
    const url = new URL(purchase?.return_url);
    return url.protocol === 'https:' && BOT_HOSTS.has(url.hostname) ? url.toString() : '';
  } catch {
    return '';
  }
}

// Bot purchases go back to the chat they started in; everything else to billing.
function afterPaidUrl(purchase, purchaseId) {
  return botReturnUrl(purchase) || billingSuccessUrl(purchaseId);
}

function autoStartKey(purchaseId) {
  return `checkout:auto-started:${purchaseId}`;
}

function wasAutoStarted(purchaseId) {
  try {
    return window.sessionStorage.getItem(autoStartKey(purchaseId)) === '1';
  } catch {
    return false;
  }
}

function markAutoStarted(purchaseId) {
  try {
    window.sessionStorage.setItem(autoStartKey(purchaseId), '1');
  } catch {
    // private mode: the manual buttons still work
  }
}

function manualRequested() {
  return new URLSearchParams(window.location.search).get('manual') === '1';
}

function shouldAutoStart(purchase, purchaseId) {
  if (!purchase || isPaidStatus(purchase.status) || isFailedStatus(purchase.status)) return false;
  if (!listPurchaseIpgs(purchase).some((ipg) => String(ipg).toLowerCase() === AUTO_IPG)) {
    return false;
  }
  if (latestCryptoTry(purchase)) return false;
  // Coming back from the gateway (or ?manual=1) must not bounce the buyer out again.
  return !manualRequested() && !wasAutoStarted(purchaseId);
}

function formatAmount(purchase, { locale } = {}) {
  const amount = Number(purchase?.amount);
  if (!Number.isFinite(amount)) return '—';
  const formatted = amount.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US');
  return `${formatted} ${purchase?.currency || ''}`.trim();
}

function isCryptoIpg(ipg) {
  return String(ipg || '').toLowerCase() === 'crypto';
}

export function BillingCheckoutView() {
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value || 'en';
  const purchaseId = useMemo(() => readPurchaseId(), []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchase, setPurchase] = useState(null);
  const [network, setNetwork] = useState('BSC');
  const [starting, setStarting] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);
  const [autoRedirect, setAutoRedirect] = useState(false);
  const startRef = useRef(null);

  const loadPurchase = useCallback(async () => {
    if (!purchaseId) {
      setError(t('billing.checkoutMissing'));
      setLoading(false);
      return null;
    }
    const data = await getPurchase(purchaseId);
    setPurchase(data);
    return data;
  }, [purchaseId, t]);

  const handleStart = async (ipg) => {
    setError('');
    setStarting(ipg);
    try {
      const started = await startPurchase(purchaseId, {
        ipg,
        network: isCryptoIpg(ipg) ? network : undefined,
      });
      if (isCryptoIpg(ipg)) {
        setQrFailed(false);
        await loadPurchase();
        return true;
      }
      if (started.redirectUrl) {
        window.location.assign(started.redirectUrl);
        return true;
      }
      throw new Error(t('billing.buyError'));
    } catch (err) {
      setError(err?.message || t('billing.buyError'));
      return false;
    } finally {
      setStarting('');
    }
  };
  startRef.current = handleStart;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const data = await loadPurchase();
        if (cancelled || !data) return;
        if (isPaidStatus(data.status)) {
          window.location.assign(afterPaidUrl(data, purchaseId));
        } else if (shouldAutoStart(data, purchaseId)) {
          markAutoStarted(purchaseId);
          setAutoRedirect(true);
          const started = await startRef.current?.(AUTO_IPG);
          if (!started && !cancelled) setAutoRedirect(false);
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || t('billing.checkoutLoadError'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadPurchase, purchaseId, t]);

  const cryptoTry = latestCryptoTry(purchase);
  const waitingCrypto =
    Boolean(cryptoTry) && !isPaidStatus(purchase?.status) && !isFailedStatus(cryptoTry?.status);

  useEffect(() => {
    if (!waitingCrypto) return undefined;
    const timer = window.setInterval(async () => {
      try {
        const data = await loadPurchase();
        if (isPaidStatus(data?.status)) {
          await verifyPurchase(purchaseId);
          window.location.assign(afterPaidUrl(data, purchaseId));
        }
      } catch {
        // keep polling; the next tick retries
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [waitingCrypto, loadPurchase, purchaseId]);

  const handleCopy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const ipgs = listPurchaseIpgs(purchase);
  const cryptoAmount = cryptoTry?.crypto_amount || cryptoTry?.amount;
  const cryptoCurrency = cryptoTry?.crypto_currency || 'USDT';
  const walletAddress = cryptoTry?.wallet_address || '';

  return (
    <DashboardContent maxWidth="md">
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Typography variant="h4">{t('billing.checkoutTitle')}</Typography>
        <Typography variant="body2" color="text.secondary">
          {t('billing.checkoutHint')}
        </Typography>
      </Stack>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      ) : null}

      {loading || autoRedirect ? (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 4 }}>
          <CircularProgress size={22} />
          <Typography variant="body2" color="text.secondary">
            {autoRedirect ? t('billing.redirecting') : t('billing.checkoutLoading')}
          </Typography>
        </Stack>
      ) : !purchase ? (
        <Alert severity="warning">{t('billing.checkoutMissing')}</Alert>
      ) : (
        <Stack spacing={2}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={1}>
              <Typography variant="subtitle2" color="text.secondary">
                {t('billing.checkoutAmount')}
              </Typography>
              <Typography variant="h5">{formatAmount(purchase, { locale })}</Typography>
              {purchase.description ? (
                <Typography variant="body2" color="text.secondary">
                  {purchase.description}
                </Typography>
              ) : null}
            </Stack>
          </Card>

          {waitingCrypto ? (
            <Card sx={{ p: 3 }}>
              <Stack spacing={2} alignItems="flex-start">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Iconify icon="solar:wallet-money-bold-duotone" width={22} />
                  <Typography variant="subtitle1">{t('billing.cryptoPayTitle')}</Typography>
                </Stack>
                <Alert severity="info">{t('billing.cryptoWaiting')}</Alert>
                <Typography variant="h6">
                  {cryptoAmount} {cryptoCurrency}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('billing.cryptoNetwork', { network: cryptoTry?.network || network })}
                </Typography>
                {!qrFailed && walletAddress ? (
                  <Box
                    component="img"
                    alt={walletAddress}
                    src={qrImageUrl(walletAddress)}
                    onError={() => setQrFailed(true)}
                    sx={{ width: 220, height: 220, borderRadius: 1, bgcolor: 'common.white' }}
                  />
                ) : null}
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: '"Vazir Code", "Vazir Code Hack", monospace',
                    wordBreak: 'break-all',
                  }}
                >
                  {walletAddress}
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => handleCopy(walletAddress)}
                  startIcon={<Iconify icon="solar:copy-bold" width={18} />}
                >
                  {copied ? t('billing.copied') : t('billing.copyAddress')}
                </Button>
              </Stack>
            </Card>
          ) : (
            <Card sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Typography variant="subtitle1">{t('billing.chooseMethod')}</Typography>
                {ipgs.some((ipg) => isCryptoIpg(ipg)) ? (
                  <FormControl fullWidth size="small">
                    <InputLabel id="crypto-network-label">
                      {t('billing.cryptoNetworkLabel')}
                    </InputLabel>
                    <Select
                      labelId="crypto-network-label"
                      label={t('billing.cryptoNetworkLabel')}
                      value={network}
                      onChange={(event) => setNetwork(event.target.value)}
                    >
                      {CRYPTO_NETWORKS.map((item) => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                ) : null}
                <Stack spacing={1.5}>
                  {ipgs.length === 0 ? (
                    <Alert severity="warning">{t('billing.noPaymentMethods')}</Alert>
                  ) : (
                    ipgs.map((ipg) => {
                      const crypto = isCryptoIpg(ipg);
                      const busy = starting === ipg;
                      return (
                        <Button
                          key={ipg}
                          variant={crypto ? 'contained' : 'outlined'}
                          disabled={Boolean(starting)}
                          onClick={() => handleStart(ipg)}
                          startIcon={
                            busy ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <Iconify
                                icon={
                                  crypto
                                    ? 'solar:wallet-money-bold-duotone'
                                    : 'solar:card-transfer-bold-duotone'
                                }
                                width={18}
                              />
                            )
                          }
                        >
                          {busy
                            ? t('billing.redirecting')
                            : crypto
                              ? t('billing.payCrypto')
                              : t('billing.payCard', { ipg })}
                        </Button>
                      );
                    })
                  )}
                </Stack>
              </Stack>
            </Card>
          )}
        </Stack>
      )}
    </DashboardContent>
  );
}

'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { fetchCoinQuota, formatCoinBalance } from 'src/lib/saas/balance';
import {
  formatMoney,
  fetchMyWallets,
  pickRegularWallet,
  flattenWalletBalances,
  filterWalletsByWorkspace,
} from 'src/lib/wallets/mine';
import {
  listProducts,
  catalogSortKey,
  purchaseProduct,
  productImageUrl,
  isCatalogProduct,
  productCoinQuota,
  productBonusCoins,
  formatProductPrice,
} from 'src/lib/shop/catalog';

import { Iconify } from 'src/components/iconify';

import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

function billingCallbackUrl() {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('from', 'shop');
  return url.toString();
}

function readPaymentQuery() {
  if (typeof window === 'undefined') return { status: null, purchaseId: null, from: null };
  const params = new URLSearchParams(window.location.search);
  return {
    status: params.get('status'),
    purchaseId: params.get('purchase_id'),
    from: params.get('from'),
  };
}

function resolveWalletWorkspaceId(user) {
  return user?.workspace_id || user?.uid || user?.user_id || null;
}

export function BillingView() {
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value || 'en';
  const { user } = useAuthContext();
  const walletWorkspaceId = resolveWalletWorkspaceId(user);

  const [loadingQuota, setLoadingQuota] = useState(true);
  const [quotaError, setQuotaError] = useState('');
  const [quota, setQuota] = useState(null);

  const [loadingWallet, setLoadingWallet] = useState(true);
  const [walletError, setWalletError] = useState('');
  const [wallet, setWallet] = useState(null);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [products, setProducts] = useState([]);

  const [buyingUid, setBuyingUid] = useState(null);
  const [buyError, setBuyError] = useState('');

  const payment = useMemo(() => readPaymentQuery(), []);

  const loadQuota = useCallback(async () => {
    setLoadingQuota(true);
    setQuotaError('');
    try {
      setQuota(await fetchCoinQuota());
    } catch (err) {
      setQuota(null);
      setQuotaError(err?.message || t('billing.balanceError'));
    } finally {
      setLoadingQuota(false);
    }
  }, [t]);

  const loadWallet = useCallback(async () => {
    setLoadingWallet(true);
    setWalletError('');
    try {
      const { items } = await fetchMyWallets();
      const scoped = filterWalletsByWorkspace(items, walletWorkspaceId);
      const picked = pickRegularWallet(scoped.length ? scoped : items);
      setWallet(picked);
    } catch (err) {
      setWallet(null);
      setWalletError(err?.message || t('billing.walletError'));
    } finally {
      setLoadingWallet(false);
    }
  }, [t, walletWorkspaceId]);

  const loadProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const data = await listProducts({
        limit: 24,
        tenantId: CONFIG.shopCatalogTenant,
        itemType: 'saas_package',
      });
      setProducts(
        data.items
          .filter(
            (p) =>
              (!p?.status || p.status === 'active') &&
              p?.item_type === 'saas_package' &&
              isCatalogProduct(p)
          )
          .sort((a, b) => catalogSortKey(a) - catalogSortKey(b))
      );
    } catch (err) {
      setProducts([]);
      setProductsError(err?.message || t('billing.productsError'));
    } finally {
      setLoadingProducts(false);
    }
  }, [t]);

  useEffect(() => {
    loadQuota();
    loadWallet();
    loadProducts();
  }, [loadQuota, loadWallet, loadProducts]);

  useEffect(() => {
    if (payment.from === 'shop' && payment.status === 'success') {
      loadQuota();
    }
  }, [payment.from, payment.status, loadQuota]);

  const handleBuy = async (product) => {
    setBuyError('');
    setBuyingUid(product.uid);
    try {
      const { redirectUrl } = await purchaseProduct(product.uid, {
        callbackUrl: billingCallbackUrl(),
      });
      window.location.assign(redirectUrl);
    } catch (err) {
      setBuyError(err?.message || t('billing.buyError'));
      setBuyingUid(null);
    }
  };

  const walletRows = flattenWalletBalances(wallet);
  const historyHref = wallet?.uid
    ? `${paths.dashboard.billingHistory}?wallet=${encodeURIComponent(wallet.uid)}`
    : paths.dashboard.billingHistory;

  const paymentAlert = (() => {
    if (payment.from !== 'shop' || !payment.status) return null;
    if (payment.status === 'success' || payment.status === 'SUCCESS') {
      return (
        <Alert severity="success" sx={{ mb: 2 }}>
          {payment.purchaseId
            ? t('billing.paymentSuccessWithCode', { code: payment.purchaseId })
            : t('billing.paymentSuccess')}
        </Alert>
      );
    }
    if (payment.status === 'pending' || payment.status === 'PENDING') {
      return (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t('billing.paymentPending')}
        </Alert>
      );
    }
    return (
      <Alert severity="warning" sx={{ mb: 2 }}>
        {t('billing.paymentIncomplete', { status: payment.status })}
      </Alert>
    );
  })();

  return (
    <DashboardContent maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 3 }}>
        {t('billing.title')}
      </Typography>

      {paymentAlert}

      {buyError ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setBuyError('')}>
          {buyError}
        </Alert>
      ) : null}

      <Grid container spacing={2} sx={{ width: '100%', mb: 2 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Iconify icon="solar:wallet-money-bold-duotone" width={22} />
                <Typography variant="subtitle1">{t('billing.coinBalance')}</Typography>
              </Stack>

              {loadingQuota ? (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    {t('billing.loadingSaas')}
                  </Typography>
                </Stack>
              ) : quotaError ? (
                <Stack spacing={1.5}>
                  <Alert severity="error">{quotaError}</Alert>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={loadQuota}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    {t('actions.retry')}
                  </Button>
                </Stack>
              ) : (
                <Stack spacing={0.75}>
                  {quota?.isPostpaid ? (
                    <>
                      <Typography variant="body2" color="text.secondary">
                        {t('billing.postpaidMode')}
                      </Typography>
                      <Stack spacing={1.5}>
                        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                          <Typography variant="caption" color="text.secondary">
                            {t('billing.creditUsage')}
                          </Typography>
                          <Typography variant="body2">
                            {t('billing.creditUsageLine', {
                              used: formatCoinBalance(quota?.outstandingDebt, { locale }),
                              limit: formatCoinBalance(quota?.creditLimit, { locale }),
                            })}
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={
                            quota?.creditLimit > 0
                              ? Math.min(
                                  100,
                                  (quota.outstandingDebt / quota.creditLimit) * 100
                                )
                              : 0
                          }
                          sx={{ height: 10, borderRadius: 1 }}
                          color={quota?.overdue ? 'error' : 'primary'}
                        />
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {t('billing.remainingHeadroom')}
                            </Typography>
                            <Typography variant="h4">
                              {formatCoinBalance(quota?.remainingHeadroom, { locale })}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {t('billing.outstandingDebt')}
                            </Typography>
                            <Typography variant="h4">
                              {formatCoinBalance(quota?.outstandingDebt, { locale })}
                            </Typography>
                          </Box>
                        </Stack>
                      </Stack>
                      {quota?.leftover > 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          {t('billing.prepaidLeftover', {
                            amount: formatCoinBalance(quota.leftover, { locale }),
                          })}
                        </Typography>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <Typography variant="h3">
                        {formatCoinBalance(quota?.available, { locale })}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('billing.assetLine', { asset: quota?.asset || 'coin' })}
                        {quota?.unit ? t('billing.unitSuffix', { unit: quota.unit }) : ''}
                      </Typography>
                    </>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    {t('billing.coinWorkspaceHint')}
                  </Typography>
                  {quota?.overdue ? (
                    <Alert severity="warning">{t('billing.overdue')}</Alert>
                  ) : null}
                </Stack>
              )}
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ p: 3, height: '100%', position: 'relative' }}>
            <Button
              component={RouterLink}
              href={historyHref}
              size="small"
              color="inherit"
              disabled={!wallet?.uid}
              startIcon={<Iconify icon="solar:history-bold-duotone" width={16} />}
              sx={{ position: 'absolute', top: 12, insetInlineEnd: 12 }}
            >
              {t('billing.history')}
            </Button>

            <Stack spacing={2} sx={{ pr: { xs: 0, sm: 10 } }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Iconify icon="solar:card-bold-duotone" width={22} />
                <Typography variant="subtitle1">{t('billing.wallet')}</Typography>
              </Stack>

              {loadingWallet ? (
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    {t('billing.loadingWallet')}
                  </Typography>
                </Stack>
              ) : walletError ? (
                <Stack spacing={1.5}>
                  <Alert severity="error">{walletError}</Alert>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={loadWallet}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    {t('actions.retry')}
                  </Button>
                </Stack>
              ) : !wallet ? (
                <Typography variant="body2" color="text.secondary">
                  {t('billing.noWallet')}
                </Typography>
              ) : walletRows.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {t('billing.emptyWallet')}
                </Typography>
              ) : (
                <Stack spacing={1} divider={<Divider flexItem />}>
                  {walletRows.map((row) => (
                    <Stack
                      key={`${row.currency}-${row.amount}`}
                      direction="row"
                      justifyContent="space-between"
                    >
                      <Typography variant="body2" color="text.secondary">
                        {row.currency}
                      </Typography>
                      <Typography variant="subtitle1">
                        {formatMoney(row.amount, { currency: row.currency, locale })}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </Stack>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h5" sx={{ mb: 1 }}>
        {t('billing.buyCredit')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('billing.buyCreditHint')}
      </Typography>

      {loadingProducts ? (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 4 }}>
          <CircularProgress size={22} />
          <Typography variant="body2" color="text.secondary">
            {t('billing.loadingProducts')}
          </Typography>
        </Stack>
      ) : productsError ? (
        <Stack spacing={1.5}>
          <Alert severity="error">{productsError}</Alert>
          <Button
            variant="outlined"
            size="small"
            onClick={loadProducts}
            sx={{ alignSelf: 'flex-start' }}
          >
            {t('actions.retry')}
          </Button>
        </Stack>
      ) : products.length === 0 ? (
        <Alert severity="info">{t('billing.noProducts')}</Alert>
      ) : (
        <Grid container spacing={2} sx={{ width: '100%' }}>
          {products.map((product) => {
            const coins = productCoinQuota(product);
            const bonus = productBonusCoins(product);
            const days = Number(product?.meta_data?.duration_days);
            const busy = buyingUid === product.uid;
            const imageUrl = productImageUrl(product);
            const isBest = Boolean(product?.meta_data?.best_value);

            return (
              <Grid key={product.uid} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                  }}
                >
                  {imageUrl ? (
                    <Box sx={{ position: 'relative' }}>
                      <CardMedia
                        component="img"
                        image={imageUrl}
                        alt={product.name || 'coins'}
                        sx={{ height: 160, objectFit: 'cover' }}
                      />
                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{ position: 'absolute', top: 10, insetInlineStart: 10 }}
                      >
                        {isBest ? (
                          <Chip size="small" color="primary" label={t('billing.bestValue')} />
                        ) : null}
                        {bonus > 0 ? (
                          <Chip
                            size="small"
                            color="warning"
                            label={t('billing.bonusCoins', { count: bonus })}
                          />
                        ) : null}
                      </Stack>
                    </Box>
                  ) : null}

                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
                      {product.name}
                    </Typography>
                    {coins != null ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {t('billing.coinCount', {
                          count: coins.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US'),
                        })}
                      </Typography>
                    ) : null}
                    {Number.isFinite(days) && days > 0 ? (
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                        {t('billing.durationDays', { days })}
                      </Typography>
                    ) : null}
                    <Typography variant="h6" sx={{ mt: 'auto', mb: 1.5 }}>
                      {formatProductPrice(product, { locale })}
                    </Typography>
                    <Button
                      fullWidth
                      variant="contained"
                      disabled={Boolean(buyingUid)}
                      onClick={() => handleBuy(product)}
                      startIcon={
                        busy ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          <Iconify icon="solar:cart-large-2-bold" width={18} />
                        )
                      }
                    >
                      {busy ? t('billing.redirecting') : t('billing.buy')}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </DashboardContent>
  );
}

'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { useAuthContext } from 'src/auth/hooks';
import {
  fetchMyWallets,
  pickRegularWallet,
  filterWalletsByWorkspace,
  fetchWalletTransactions,
  formatTransactionAmount,
  formatTransactionWhen,
} from 'src/lib/wallets/mine';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const PAGE_SIZE = 50;

function resolveWalletWorkspaceId(user) {
  return user?.workspace_id || user?.uid || user?.user_id || null;
}

function readWalletQuery() {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('wallet');
}

export function BillingHistoryView() {
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value || 'en';
  const { user } = useAuthContext();
  const walletWorkspaceId = resolveWalletWorkspaceId(user);
  const requestedWalletUid = useMemo(() => readWalletQuery(), []);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { items } = await fetchMyWallets();
      const scoped = filterWalletsByWorkspace(items, walletWorkspaceId);
      const candidates = scoped.length ? scoped : items;
      const picked =
        (requestedWalletUid &&
          candidates.find((w) => w?.uid === requestedWalletUid)) ||
        pickRegularWallet(candidates);
      setWallet(picked || null);

      if (!picked?.uid) {
        setTransactions([]);
        setTotal(0);
        return;
      }

      const data = await fetchWalletTransactions(picked.uid, {
        offset: 0,
        limit: PAGE_SIZE,
      });
      setTransactions(data.items);
      setTotal(data.total);
    } catch (err) {
      setWallet(null);
      setTransactions([]);
      setTotal(0);
      setError(err?.message || t('billing.transactionsError'));
    } finally {
      setLoading(false);
    }
  }, [t, walletWorkspaceId, requestedWalletUid]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardContent maxWidth="lg">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h4">{t('billing.historyTitle')}</Typography>
          <Typography variant="body2" color="text.secondary">
            {t('billing.historyHint')}
          </Typography>
        </Stack>
        <Button
          component={RouterLink}
          href={paths.dashboard.billing}
          variant="outlined"
          color="inherit"
          startIcon={<Iconify icon="eva:arrow-ios-back-fill" width={18} />}
        >
          {t('billing.backToBilling')}
        </Button>
      </Stack>

      {error ? (
        <Stack spacing={1.5} sx={{ mb: 2 }}>
          <Alert severity="error">{error}</Alert>
          <Button
            variant="outlined"
            size="small"
            onClick={load}
            sx={{ alignSelf: 'flex-start' }}
          >
            {t('actions.retry')}
          </Button>
        </Stack>
      ) : null}

      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('billing.historyColWhen')}</TableCell>
                <TableCell>{t('billing.historyColDescription')}</TableCell>
                <TableCell>{t('billing.historyColCurrency')}</TableCell>
                <TableCell align="right">{t('billing.historyColAmount')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={28} />
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading && !wallet ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      {t('billing.noWallet')}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading && wallet && transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      {t('billing.noTransactions')}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}

              {!loading &&
                transactions.map((tx) => {
                  const amount = Number(tx?.amount);
                  const positive = Number.isFinite(amount) && amount >= 0;
                  return (
                    <TableRow key={tx.uid} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {formatTransactionWhen(tx, { locale })}
                      </TableCell>
                      <TableCell>
                        {tx.label || tx.description || t('billing.transactionFallback')}
                      </TableCell>
                      <TableCell>{tx.currency || '—'}</TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          whiteSpace: 'nowrap',
                          color: positive ? 'success.main' : 'error.main',
                          fontWeight: 600,
                        }}
                      >
                        {formatTransactionAmount(tx, { locale })}
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {!loading && total > transactions.length ? (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
          {t('billing.historyShowing', {
            shown: transactions.length,
            total,
          })}
        </Typography>
      ) : null}
    </DashboardContent>
  );
}

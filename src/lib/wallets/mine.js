import { CONFIG } from 'src/global-config';
import { fetchWithAuth } from 'src/lib/http/fetch-with-auth';
import { parseJsonSafe, apiErrorMessage } from 'src/lib/http/api-error';

// ----------------------------------------------------------------------
// Direct Accounting / wallets (wallets.uln.me)
// ----------------------------------------------------------------------

function walletsBase() {
  return (
    CONFIG.walletsApiBase || 'https://wallets.uln.me/api/accounting/v1'
  ).replace(/\/$/, '');
}

function headers() {
  return { Accept: 'application/json' };
}

/**
 * GET /wallets/mine — paginated wallets owned by current user
 */
export async function fetchMyWallets({ signal } = {}) {
  const res = await fetchWithAuth(`${walletsBase()}/wallets/mine`, {
    method: 'GET',
    headers: headers(),
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(apiErrorMessage(json, 'Failed to load wallet'));
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  const items = json?.items ?? json?.data?.items ?? [];
  return {
    items: Array.isArray(items) ? items : [],
    raw: json,
  };
}

/** Prefer regular-purpose wallet; fall back to first item. */
export function pickRegularWallet(wallets) {
  const list = Array.isArray(wallets) ? wallets : [];
  return list.find((w) => w?.wallet_purpose === 'regular') || list[0] || null;
}

/**
 * Keep only wallets for the active USSO workspace.
 * Skips filtering when workspaceId is missing/equals user id (legacy session).
 */
export function filterWalletsByWorkspace(wallets, workspaceId) {
  const list = Array.isArray(wallets) ? wallets : [];
  if (!workspaceId) return list;
  return list.filter((w) => String(w?.workspace_id || '') === String(workspaceId));
}

/**
 * Flatten balance map into [{ currency, amount }]
 * Supports shapes used by ice premium: balance[currency].stats.IRR or balance[currency] number
 */
export function flattenWalletBalances(wallet) {
  const balance = wallet?.balance || {};
  const rows = [];
  for (const [key, data] of Object.entries(balance)) {
    if (data == null) continue;
    if (typeof data === 'number' || typeof data === 'string') {
      const amount = Number(data);
      if (Number.isFinite(amount)) rows.push({ currency: key, amount });
      continue;
    }
    if (typeof data === 'object') {
      const currency = data.currency || key;
      const amount = Number(
        data.available ?? data.total ?? data.amount ?? data.stats?.[currency] ?? NaN
      );
      if (Number.isFinite(amount)) {
        rows.push({ currency, amount });
      }
    }
  }
  return rows;
}

/**
 * GET /wallets/{uid}/transactions
 */
export async function fetchWalletTransactions(
  walletUid,
  { offset = 0, limit = 20, signal } = {}
) {
  if (!walletUid) throw new Error('wallet uid is required');
  const qs = new URLSearchParams({
    offset: String(offset),
    limit: String(limit),
  });
  const res = await fetchWithAuth(`${walletsBase()}/wallets/${walletUid}/transactions?${qs}`, {
    method: 'GET',
    headers: headers(),
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(apiErrorMessage(json, 'Failed to load transactions'));
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  const items = json?.items ?? json?.data?.items ?? [];
  const total = Number(json?.total ?? json?.data?.total ?? items.length);
  return {
    items: Array.isArray(items) ? items : [],
    total: Number.isFinite(total) ? total : items.length,
    offset,
    limit,
    raw: json,
  };
}

export function formatTransactionAmount(tx, { locale = 'fa' } = {}) {
  const amount = Number(tx?.amount);
  if (!Number.isFinite(amount)) return '—';
  const currency = tx?.currency || 'IRR';
  const formatted = Math.abs(amount).toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US', {
    maximumFractionDigits: currency === 'IRR' || currency === 'IRT' ? 0 : 2,
  });
  const sign = amount >= 0 ? '+' : '−';
  if (currency === 'IRR' || currency === 'IRT') {
    if (locale === 'fa') {
      const toman = currency === 'IRT' ? Math.abs(amount) : Math.abs(amount) / 10;
      const tomanFormatted = toman.toLocaleString('fa-IR', {
        maximumFractionDigits: 0,
      });
      return `${sign}${tomanFormatted} تومان`;
    }
    return `${sign}${formatted} ${currency}`;
  }
  return `${sign}${formatted} ${currency}`;
}

export function formatTransactionWhen(tx, { locale = 'fa' } = {}) {
  const raw = tx?.created_at;
  if (!raw) return '—';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatMoney(amount, { currency = 'IRR', locale = 'fa' } = {}) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return '—';
  const formatted = value.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US', {
    maximumFractionDigits: 2,
  });
  if (currency === 'IRR' || currency === 'IRT') {
    return locale === 'fa' ? `${formatted} ریال` : `${formatted} IRR`;
  }
  return `${formatted} ${currency}`;
}

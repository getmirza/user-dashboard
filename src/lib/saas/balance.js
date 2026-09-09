import { CONFIG } from 'src/global-config';
import { fetchWithAuth } from 'src/lib/http/fetch-with-auth';

// ----------------------------------------------------------------------
// Direct call to SaaS (saas.uln.me) — same source as mirza-bot.
// Requires CORS_ORIGINS to include https://panel.uln.me (configured on SaaS).
// Workspace comes from the session JWT on SaaS; do not send workspace_id.
// ----------------------------------------------------------------------

function saasBase() {
  return (CONFIG.saasApiBase || 'https://saas.uln.me/api/saas/v1').replace(/\/$/, '');
}

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * True USSO workspace id for UI filtering (not for SaaS quota query).
 * Ignores the common case where session.workspace_id equals the user id.
 */
export function resolveCoinWorkspaceId(user) {
  const workspaceId = user?.workspace_id;
  if (!workspaceId) return undefined;
  const uid = user?.uid || user?.user_id || user?.id;
  if (uid && String(workspaceId) === String(uid)) return undefined;
  return workspaceId;
}

/**
 * GET /enrollments/quotas?asset=coin
 * SaaS resolves workspace_id from the authenticated user/JWT.
 */
export async function fetchCoinQuota({ asset = 'coin', signal } = {}) {
  const headers = { Accept: 'application/json' };

  const qs = new URLSearchParams({ asset });
  const res = await fetchWithAuth(`${saasBase()}/enrollments/quotas?${qs}`, {
    method: 'GET',
    headers,
    credentials: 'include',
    signal,
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    const message =
      json?.message?.fa ||
      json?.message?.en ||
      (typeof json?.detail === 'string' ? json.detail : null) ||
      'Failed to load balance';
    const err = new Error(message);
    err.status = res.status;
    err.payload = json;
    throw err;
  }

  const available = toNumber(json?.available ?? json?.quota ?? json?.data?.quota ?? 0);
  const leftover = toNumber(json?.leftover ?? 0);
  const creditLimit = toNumber(json?.credit_limit ?? 0);
  const outstandingDebt = toNumber(json?.outstanding_debt ?? 0);
  const remainingHeadroom = toNumber(json?.remaining_headroom ?? 0);
  const billingMode = json?.billing_mode || 'postpaid';

  return {
    asset: json?.asset || asset,
    billingMode,
    isPostpaid: billingMode === 'postpaid',
    available,
    quota: available,
    leftover,
    creditLimit,
    outstandingDebt,
    remainingHeadroom,
    unit: json?.unit || null,
    variant: json?.variant ?? null,
    overdue: Boolean(json?.overdue),
    raw: json,
  };
}

export function formatCoinBalance(quota, { locale = 'fa' } = {}) {
  const value = Number(quota);
  if (!Number.isFinite(value)) return '—';
  const formatted =
    Math.abs(value - Math.round(value)) < 1e-9
      ? String(Math.round(value))
      : value.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US', {
          maximumFractionDigits: 2,
        });
  return `${formatted} 🪙`;
}

export function formatBillingSummary(snapshot, { locale = 'fa' } = {}) {
  if (!snapshot) return '—';
  if (!snapshot.isPostpaid) {
    return formatCoinBalance(snapshot.available, { locale });
  }
  const leftover = formatCoinBalance(snapshot.leftover, { locale });
  const headroom = formatCoinBalance(snapshot.remainingHeadroom, { locale });
  const debt = formatCoinBalance(snapshot.outstandingDebt, { locale });
  if (locale === 'fa') {
    return `مانده: ${leftover} · تا سقف: ${headroom} · بدهی: ${debt}`;
  }
  return `Leftover: ${leftover} · Headroom: ${headroom} · Debt: ${debt}`;
}

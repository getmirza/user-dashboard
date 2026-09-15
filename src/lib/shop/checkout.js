import { CONFIG } from 'src/global-config';
import { fetchWithAuth } from 'src/lib/http/fetch-with-auth';
import { parseJsonSafe, apiErrorMessage } from 'src/lib/http/api-error';

// ----------------------------------------------------------------------

export const CRYPTO_NETWORKS = [
  { id: 'BSC', label: 'BNB Smart Chain (BEP-20)' },
  { id: 'TRON', label: 'TRON (TRC-20)' },
  { id: 'ETHEREUM', label: 'Ethereum' },
  { id: 'POLYGON', label: 'Polygon' },
];

function shopBase() {
  return (CONFIG.shopApiBase || 'https://getmirza.ir/api/shop/v1').replace(/\/$/, '');
}

function headers(json = false) {
  const h = { Accept: 'application/json' };
  if (json) h['Content-Type'] = 'application/json';
  return h;
}

function raiseIfFailed(res, json, fallback) {
  if (res.ok) return json;
  const err = new Error(apiErrorMessage(json, fallback));
  err.status = res.status;
  err.payload = json;
  throw err;
}

export async function getPurchase(purchaseId, { signal } = {}) {
  if (!purchaseId) throw new Error('purchase id is required');
  const res = await fetchWithAuth(`${shopBase()}/purchases/${purchaseId}`, {
    method: 'GET',
    headers: headers(),
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  return raiseIfFailed(res, json, 'Failed to load purchase');
}

export async function startPurchase(purchaseId, { ipg, network, signal } = {}) {
  if (!purchaseId) throw new Error('purchase id is required');
  if (!ipg) throw new Error('ipg is required');
  const qs = new URLSearchParams({ ipg });
  if (network) qs.set('network', network);
  const res = await fetchWithAuth(`${shopBase()}/purchases/${purchaseId}/start?${qs}`, {
    method: 'POST',
    headers: headers(true),
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  raiseIfFailed(res, json, 'Failed to start payment');
  return {
    redirectUrl: json?.redirect_url || '',
    purchaseId: json?.purchase_id || purchaseId,
    ipg: json?.ipg || ipg,
    ipgs: json?.ipgs || [],
    crypto: json?.crypto || null,
    raw: json,
  };
}

export async function verifyPurchase(purchaseId, { signal } = {}) {
  if (!purchaseId) throw new Error('purchase id is required');
  const res = await fetchWithAuth(`${shopBase()}/purchases/${purchaseId}/verify`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  return raiseIfFailed(res, json, 'Failed to verify purchase');
}

export function listPurchaseIpgs(purchase) {
  const fromField = purchase?.ipgs || purchase?.available_ipgs || [];
  return Array.isArray(fromField) ? fromField : [];
}

export function latestCryptoTry(purchase) {
  const tries = purchase?.tries && typeof purchase.tries === 'object' ? purchase.tries : {};
  const cryptoTries = Object.values(tries).filter(
    (trial) => String(trial?.ipg || '').toLowerCase() === 'crypto'
  );
  return cryptoTries.at(-1) || null;
}

export function isPaidStatus(status) {
  const value = String(status || '').toUpperCase();
  return value === 'SUCCESS' || value === 'PAID';
}

export function isFailedStatus(status) {
  const value = String(status || '').toUpperCase();
  return value === 'FAILED' || value === 'EXPIRED';
}

export function qrImageUrl(value) {
  if (!value) return '';
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(value)}`;
}

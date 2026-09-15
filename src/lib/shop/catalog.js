import { CONFIG } from 'src/global-config';
import { fetchWithAuth } from 'src/lib/http/fetch-with-auth';
import { parseJsonSafe, apiErrorMessage } from 'src/lib/http/api-error';

// ----------------------------------------------------------------------
// ----------------------------------------------------------------------

function shopBase() {
  return (CONFIG.shopApiBase || 'https://getmirza.ir/api/shop/v1').replace(/\/$/, '');
}

function headers(json = false) {
  const h = { Accept: 'application/json' };
  if (json) h['Content-Type'] = 'application/json';
  return h;
}

/**
 * GET /products/public — public paginated catalog.
 */
export async function listProducts({ offset = 0, limit = 20, tenantId, itemType, signal } = {}) {
  const qs = new URLSearchParams({
    offset: String(offset),
    limit: String(limit),
  });
  if (tenantId) qs.set('tenant_id', tenantId);
  if (itemType) qs.set('item_type', itemType);
  const res = await fetchWithAuth(`${shopBase()}/products/public?${qs}`, {
    method: 'GET',
    headers: headers(),
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(apiErrorMessage(json, 'Failed to load products'));
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  const items = json?.items ?? json?.data?.items ?? (Array.isArray(json) ? json : []);
  const total = Number(json?.total ?? json?.data?.total ?? items.length);
  return {
    items: Array.isArray(items) ? items : [],
    total: Number.isFinite(total) ? total : items.length,
    offset,
    limit,
    raw: json,
  };
}

/**
 * POST /baskets/items/purchase?callback_url=
 * body: { uid, quantity }
 * returns redirect_url (IPG / checkout)
 */
export async function purchaseProduct(productUid, { callbackUrl, quantity = '1', signal } = {}) {
  if (!productUid) throw new Error('product uid is required');
  if (!callbackUrl) throw new Error('callback_url is required');

  const qs = new URLSearchParams({ callback_url: callbackUrl });
  const res = await fetchWithAuth(`${shopBase()}/baskets/items/purchase?${qs}`, {
    method: 'POST',
    headers: headers(true),
    credentials: 'include',
    signal,
    body: JSON.stringify({ uid: productUid, quantity: String(quantity) }),
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(apiErrorMessage(json, 'Failed to start purchase'));
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  const redirectUrl = json?.redirect_url || json?.data?.redirect_url || '';
  if (!redirectUrl) {
    const err = new Error('Purchase did not return a redirect URL');
    err.payload = json;
    throw err;
  }
  return {
    redirectUrl,
    purchaseId: json?.purchase_id || json?.data?.purchase_id || '',
    ipgs: json?.ipgs || json?.data?.ipgs || [],
    raw: json,
  };
}

export function isCatalogProduct(product) {
  const meta = product?.meta_data || {};
  if (meta.hidden || meta.test) return false;
  if (meta.catalog === true) return true;
  const name = String(product?.name || '');
  if (/\btest\b|آزمایش/i.test(name)) return false;
  return false;
}

export function catalogSortKey(product) {
  const order = Number(product?.meta_data?.sort);
  if (Number.isFinite(order)) return order;
  const coins = productCoinQuota(product);
  return coins ?? Number.MAX_SAFE_INTEGER;
}

export function productImageUrl(product) {
  const fromMeta = product?.meta_data?.image_url;
  if (typeof fromMeta === 'string' && fromMeta.trim()) {
    return fromMeta.trim();
  }
  const coins = productCoinQuota(product);
  if (coins === 100) return '/assets/billing/packages/coins-100.webp';
  if (coins === 300) return '/assets/billing/packages/coins-300.webp';
  if (coins === 1200) return '/assets/billing/packages/coins-1200.webp';
  return null;
}

export function productBonusCoins(product) {
  const bonus = Number(product?.meta_data?.bonus_coins);
  return Number.isFinite(bonus) && bonus > 0 ? bonus : 0;
}

export function productBundles(product) {
  return Array.isArray(product?.bundles) ? product.bundles : [];
}

export function productCoinQuota(product) {
  const bundles = Array.isArray(product?.bundles) ? product.bundles : [];
  const coin = bundles.find((item) => String(item?.asset || '').toLowerCase() === 'coin');
  if (!coin) return null;
  const quota = Number(coin.quota);
  return Number.isFinite(quota) ? quota : null;
}

export function formatProductPrice(product, { locale = 'fa' } = {}) {
  const price = Number(product?.unit_price);
  if (!Number.isFinite(price)) return '—';
  const currency = product?.currency || 'IRR';
  const digits =
    currency === 'BNB' || currency === 'ETH' || currency === 'TRX'
      ? 8
      : currency === 'USDT' || currency === 'USDC' || currency === 'USD'
        ? 2
        : 0;
  const formatted = price.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  if (currency === 'IRR' || currency === 'IRT') {
    if (locale === 'fa') {
      const toman = currency === 'IRT' ? price : price / 10;
      const tomanFormatted = toman.toLocaleString('fa-IR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
      return `${tomanFormatted} تومان`;
    }
    return locale === 'fa' ? `${formatted} ریال` : `${formatted} IRR`;
  }
  return `${formatted} ${currency}`;
}

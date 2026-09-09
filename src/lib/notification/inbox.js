import { CONFIG } from 'src/global-config';
import { fetchWithAuth } from 'src/lib/http/fetch-with-auth';
import { parseJsonSafe, apiErrorMessage } from 'src/lib/http/api-error';

// ----------------------------------------------------------------------
// Direct Notification API (notification.uln.me)
// ----------------------------------------------------------------------

function notifBase() {
  return (
    CONFIG.notificationApiBase || 'https://notification.uln.me/api/notification/v1'
  ).replace(/\/$/, '');
}

function headers(json = false) {
  const h = { Accept: 'application/json' };
  if (json) h['Content-Type'] = 'application/json';
  return h;
}

/**
 * GET /notifications — { items, total, ... }
 */
export async function listNotifications({ offset = 0, limit = 20, signal } = {}) {
  const qs = new URLSearchParams({
    offset: String(offset),
    limit: String(limit),
  });
  const res = await fetchWithAuth(`${notifBase()}/notifications?${qs}`, {
    method: 'GET',
    headers: headers(),
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(apiErrorMessage(json, 'Failed to load notifications'));
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  const items = json?.items ?? json?.data?.items ?? [];
  const total = Number(json?.total ?? json?.data?.total ?? items.length);
  return {
    items: Array.isArray(items) ? items : [],
    total: Number.isFinite(total) ? total : items.length,
    raw: json,
  };
}

/**
 * GET /notifications/statistics — { total_count, unread_count, read_count }
 */
export async function fetchNotificationStats({ signal } = {}) {
  const res = await fetchWithAuth(`${notifBase()}/notifications/statistics`, {
    method: 'GET',
    headers: headers(),
    credentials: 'include',
    signal,
  });
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(apiErrorMessage(json, 'Failed to load notification stats'));
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  const data = json?.data ?? json;
  return {
    totalCount: Number(data?.total_count ?? 0),
    unreadCount: Number(data?.unread_count ?? 0),
    readCount: Number(data?.read_count ?? 0),
    raw: json,
  };
}

/**
 * POST /notifications/read — mark all as read (204)
 * Body requires user_id per MarkAllAsReadSchema.
 */
export async function markAllNotificationsRead({ userId, signal } = {}) {
  if (!userId) throw new Error('userId is required');
  const res = await fetchWithAuth(`${notifBase()}/notifications/read`, {
    method: 'POST',
    headers: headers(true),
    credentials: 'include',
    signal,
    body: JSON.stringify({ user_id: userId }),
  });
  if (res.status === 204) return true;
  const json = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(apiErrorMessage(json, 'Failed to mark notifications as read'));
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  return true;
}

/** Map API notification → UI drawer item shape */
export function toDrawerNotification(item) {
  const isRead = Boolean(item?.is_read ?? item?.read_at);
  return {
    id: item?.uid || item?.id,
    type: item?.category || 'order',
    title: item?.title || '',
    category: item?.category || 'general',
    isUnRead: !isRead,
    avatarUrl: null,
    createdAt: item?.created_at || item?.createdAt || new Date().toISOString(),
    message: item?.message || '',
    actionUrl: item?.action_url || null,
    raw: item,
  };
}

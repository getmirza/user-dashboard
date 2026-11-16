import { toolkitClient } from 'src/lib/http/clients';

import { compactParams, taskListParams } from './backoffice-params';

// ----------------------------------------------------------------------
// Back-office API of ai-toolkit, mounted at /backoffice. Requests use the
// cookie session; the server decides who may read or write.

const BASE = '/backoffice';

const seg = (value) => encodeURIComponent(String(value));

/**
 * May this person use the back-office? Only decides whether the menu entry
 * shows; the server checks every request anyway. True only for a clear yes.
 */
export async function getBackofficeAccess() {
  try {
    const { data } = await toolkitClient.get(`${BASE}/access`, { skipAuthRedirect: true });
    return data?.allowed === true;
  } catch {
    return false; // 401, 403, network: no
  }
}

export async function getSummary() {
  const { data } = await toolkitClient.get(`${BASE}/summary`);
  return data;
}

/** @param {object} params API names: sort, order, channel, q, period_days, limit, offset */
export async function listUsers(params) {
  const { data } = await toolkitClient.get(`${BASE}/users`, {
    params: compactParams(params),
  });
  return data;
}

export async function getUser(userId, { periodDays } = {}) {
  const { data } = await toolkitClient.get(`${BASE}/users/${seg(userId)}`, {
    params: compactParams({ period_days: periodDays }),
  });
  return data;
}

/** Writes an audit row on the server. Call only after the admin confirmed. */
export async function revealContact(userId) {
  const { data } = await toolkitClient.post(`${BASE}/users/${seg(userId)}/reveal-contact`);
  return data;
}

/**
 * Contact handles (phone / Telegram / Bale) for the users on a task page.
 * Writes one audit row per user on the server.
 * @param {string[]} userIds at most 100
 */
export async function getContacts(userIds) {
  const ids = [...new Set(userIds.filter(Boolean))].slice(0, 100);
  if (!ids.length) return {};
  const { data } = await toolkitClient.get(`${BASE}/contacts`, {
    params: { user_ids: ids.join(',') },
  });
  return data.items || {};
}

export async function listTasks(filters) {
  const { data } = await toolkitClient.get(`${BASE}/tasks`, {
    params: taskListParams({ limit: 50, ...filters }),
  });
  return data;
}

export async function getTask(type, uid) {
  const { data } = await toolkitClient.get(`${BASE}/tasks/${seg(type)}/${seg(uid)}`);
  return data;
}

export async function addTaskNote(type, uid, { rating, note, tags }) {
  const { data } = await toolkitClient.post(`${BASE}/tasks/${seg(type)}/${seg(uid)}/notes`, {
    rating: rating ?? null,
    note: note || null,
    tags: tags || [],
  });
  return data;
}

export async function listBenchmarks() {
  const { data } = await toolkitClient.get(`${BASE}/benchmarks`);
  return data;
}

export async function getBenchmark(area, runId) {
  const { data } = await toolkitClient.get(`${BASE}/benchmarks/${seg(area)}/${seg(runId)}`);
  return data;
}

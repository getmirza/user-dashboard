import { ussoEndpoint } from 'src/lib/usso/auth';
import { toolkitClient } from 'src/lib/http/clients';
import { refreshAccessTokenOnce } from 'src/lib/http/refresh';

import { compactParams, taskListParams } from './backoffice-params';

// ----------------------------------------------------------------------
// Back-office API of ai-toolkit, mounted at /backoffice. Requests use the
// cookie session; the server decides who may read or write.

const BASE = '/backoffice';

const seg = (value) => encodeURIComponent(String(value));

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

const USSO_USERS_PAGE_LIMIT = 100;
const USSO_USERS_MAX_PAGES = 10;

/**
 * Fetch user registration timestamps since `sinceIso` from USSO.
 * Uses the caller's cookie session and fails soft (ok: false) if unauthorized.
 */
export async function fetchRecentRegistrations(sinceIso, { maxPages = USSO_USERS_MAX_PAGES } = {}) {
  if (!sinceIso) {
    return { ok: false, timestamps: [], total: null, truncated: false };
  }

  const timestamps = [];
  let fetchedCount = 0;
  let total = null;
  let truncated = false;
  let refreshed = false;

  try {
    for (let page = 0; page < maxPages; page += 1) {
      const offset = page * USSO_USERS_PAGE_LIMIT;
      const params = new URLSearchParams({
        created_at_from: sinceIso,
        limit: String(USSO_USERS_PAGE_LIMIT),
        offset: String(offset),
      });
      const url = `${ussoEndpoint('users')}?${params.toString()}`;
      let res = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });

      if (res.status === 401 && !refreshed) {
        refreshed = true;
        const okRefresh = await refreshAccessTokenOnce();
        if (okRefresh) {
          res = await fetch(url, {
            method: 'GET',
            credentials: 'include',
            headers: { Accept: 'application/json' },
          });
        }
      }

      if (!res.ok) {
        return { ok: false, timestamps: [], total: null, truncated: false };
      }

      const json = await res.json().catch(() => null);
      if (!json || !Array.isArray(json.items)) {
        return { ok: false, timestamps: [], total: null, truncated: false };
      }

      if (typeof json.total === 'number') {
        total = json.total;
      }
      fetchedCount += json.items.length;
      for (const item of json.items) {
        if (item?.created_at) timestamps.push(item.created_at);
      }

      const pageLimit = Number(json.limit) > 0 ? Number(json.limit) : USSO_USERS_PAGE_LIMIT;
      const doneByLength = json.items.length < pageLimit;
      const doneByTotal = total !== null && fetchedCount >= total;
      if (doneByLength || doneByTotal) {
        break;
      }
      if (page === maxPages - 1) {
        truncated = total !== null ? fetchedCount < total : json.items.length >= pageLimit;
      }
    }

    return { ok: true, timestamps, total: total ?? fetchedCount, truncated };
  } catch {
    return { ok: false, timestamps: [], total: null, truncated: false };
  }
}

export async function getKeyboardQuality(params) {
  const { data } = await toolkitClient.get('/dictation/quality/intelligence', {
    params: compactParams(params),
  });
  return data;
}

// ----------------------------------------------------------------------
// User problems: error reports and failed tasks, grouped for a decision.

export async function listProblems(days) {
  // The first read after a quiet time also copies the new reports.
  const { data } = await toolkitClient.get(`${BASE}/problems`, { params: { days } });
  return data;
}

/** Words the person changed or the keyboard did not offer. Writes an audit row. */
export async function listWordMisses(days) {
  const { data } = await toolkitClient.get(`${BASE}/problems/words`, { params: { days } });
  return data;
}

/** How often the keyboard fell short, by week and released version. Writes an audit row. */
export async function listShortfalls(days) {
  const { data } = await toolkitClient.get(`${BASE}/problems/shortfalls`, { params: { days } });
  return data;
}

/** Who met one problem on one surface and its newest occurrences. Writes an audit row. */
export async function getProblemPeople(key, days, surface) {
  const { data } = await toolkitClient.get(`${BASE}/problems/${seg(key)}/people`, {
    params: { days, surface },
  });
  return data;
}

/** What the person did before one report. Writes an audit row. */
export async function getProblemSteps(eventId) {
  const { data } = await toolkitClient.get(`${BASE}/problems/steps/${seg(eventId)}`);
  return data;
}

/** @param {'fix'|'later'|'ignore'|'fixed'|null} state null takes the decision back */
export async function decideProblem(key, { state, note }) {
  const { data } = await toolkitClient.put(`${BASE}/problems/${seg(key)}/decision`, {
    state,
    note: note || null,
  });
  return data;
}

// ----------------------------------------------------------------------

/** What one person did on one day (YYYY-MM-DD; newest active day without it). Audited. */
export async function getJourney(userId, day) {
  const { data } = await toolkitClient.get(`${BASE}/journeys/${seg(userId)}`, {
    params: compactParams({ day }),
  });
  return data;
}

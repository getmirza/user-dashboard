import { test, expect, afterEach } from 'bun:test';

import { fetchRecentRegistrations } from './backoffice';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('fetchRecentRegistrations paginates USSO users and returns all timestamps', async () => {
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    if (url.includes('offset=0')) {
      return new Response(
        JSON.stringify({
          items: [{ created_at: '2026-12-06T10:00:00Z' }, { created_at: '2026-12-06T11:00:00Z' }],
          total: 3,
          limit: 2,
        }),
        { status: 200 }
      );
    }
    return new Response(
      JSON.stringify({
        items: [{ created_at: '2026-12-07T01:00:00Z' }],
        total: 3,
        limit: 2,
      }),
      { status: 200 }
    );
  };

  const res = await fetchRecentRegistrations('2026-11-07T20:30:00.000Z');
  expect(res).toEqual({
    ok: true,
    timestamps: ['2026-12-06T10:00:00Z', '2026-12-06T11:00:00Z', '2026-12-07T01:00:00Z'],
    total: 3,
    truncated: false,
  });
  expect(calls).toHaveLength(2);
});

test('fetchRecentRegistrations marks truncated when maxPages limit stops before total', async () => {
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        items: [{ created_at: '2026-12-06T10:00:00Z' }, {}],
        total: 5,
        limit: 2,
      }),
      { status: 200 }
    );

  const res = await fetchRecentRegistrations('2026-11-07T20:30:00.000Z', { maxPages: 2 });
  expect(res.ok).toBe(true);
  expect(res.timestamps).toEqual(['2026-12-06T10:00:00Z', '2026-12-06T10:00:00Z']);
  expect(res.total).toBe(5);
  expect(res.truncated).toBe(true);
});

test('fetchRecentRegistrations retries once via single-flight refresh on 401 and fails soft on 403', async () => {
  let step = 0;
  globalThis.fetch = async (url) => {
    step += 1;
    if (url.includes('/auth/refresh')) {
      return new Response(JSON.stringify({ status: 'refreshed' }), { status: 200 });
    }
    if (step === 1) {
      return new Response('unauthorized', { status: 401 });
    }
    return new Response(
      JSON.stringify({ items: [{ created_at: '2026-12-07T03:00:00Z' }], total: 1, limit: 100 }),
      { status: 200 }
    );
  };

  const okRes = await fetchRecentRegistrations('2026-11-07T20:30:00.000Z');
  expect(okRes).toEqual({
    ok: true,
    timestamps: ['2026-12-07T03:00:00Z'],
    total: 1,
    truncated: false,
  });

  globalThis.fetch = async () => new Response('forbidden', { status: 403 });
  const denied = await fetchRecentRegistrations('2026-11-07T20:30:00.000Z');
  expect(denied).toEqual({ ok: false, timestamps: [], total: null, truncated: false });

  globalThis.fetch = async () => {
    throw new Error('network down');
  };
  const errRes = await fetchRecentRegistrations('2026-11-07T20:30:00.000Z');
  expect(errRes).toEqual({ ok: false, timestamps: [], total: null, truncated: false });
});

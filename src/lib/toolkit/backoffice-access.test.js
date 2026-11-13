import { test, expect, describe } from 'bun:test';

import { createAccessStore } from './backoffice-access';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function setup(check, extra = {}) {
  let clock = 1_000;
  const store = createAccessStore({ check, now: () => clock, ttlMs: 60_000, ...extra });
  return { store, advance: (ms) => (clock += ms) };
}

describe('back-office access store', () => {
  test('is hidden before any answer (pending) and when nobody is signed in', () => {
    const gate = deferred();
    const { store } = setup(() => gate.promise);
    expect(store.getSnapshot('u1')).toBe(false);
    store.sync('u1');
    expect(store.getSnapshot('u1')).toBe(false); // still pending
    store.sync(null);
    expect(store.getSnapshot('u1')).toBe(false);
  });

  test('shows only after the server answered allowed', async () => {
    const { store } = setup(async () => true);
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(true);
  });

  test('a 403 (not allowed) stays hidden', async () => {
    const { store } = setup(async () => false);
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(false);
  });

  test('a network error or a thrown 403 fails closed', async () => {
    const { store } = setup(async () => {
      throw new Error('Network Error');
    });
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(false);
  });

  test('only a strict true counts as allowed', async () => {
    const { store } = setup(async () => 'yes');
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(false);
  });

  test('a stale key from before sign-in change is never a yes', async () => {
    const { store } = setup(async () => true);
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u2')).toBe(false);
    expect(store.getSnapshot('')).toBe(false);
    expect(store.getSnapshot(null)).toBe(false);
  });

  test('sign-out clears the answer at once', async () => {
    const { store } = setup(async () => true);
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(true);
    store.sync(null);
    expect(store.getSnapshot('u1')).toBe(false);
  });

  test('a late answer for a signed-out session is ignored', async () => {
    const gate = deferred();
    const { store } = setup(() => gate.promise);
    store.sync('u1');
    store.sync(null);
    gate.resolve(true);
    await tick();
    expect(store.getSnapshot('u1')).toBe(false);
  });

  test('a different user never inherits the previous answer', async () => {
    const answers = { u1: true, u2: false };
    const { store } = setup(async (key) => answers[key], {});
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(true);
    store.sync('u2');
    expect(store.getSnapshot('u1')).toBe(false); // the old user's answer is gone
    expect(store.getSnapshot('u2')).toBe(false); // hidden while u2 is checked
    await tick();
    expect(store.getSnapshot('u2')).toBe(false);
  });

  test('a late answer for the previous user is ignored', async () => {
    const first = deferred();
    const second = deferred();
    const gates = { u1: first, u2: second };
    const { store } = setup((key) => gates[key].promise);
    store.sync('u1');
    store.sync('u2');
    second.resolve(false);
    await tick();
    first.resolve(true);
    await tick();
    expect(store.getSnapshot('u1')).toBe(false);
    expect(store.getSnapshot('u2')).toBe(false);
  });

  test('uses the cached answer inside the TTL and checks again after it', async () => {
    let calls = 0;
    const { store, advance } = setup(async () => {
      calls += 1;
      return true;
    });
    store.sync('u1');
    await tick();
    advance(30_000);
    store.sync('u1');
    await tick();
    expect(calls).toBe(1);
    advance(31_000);
    store.sync('u1');
    await tick();
    expect(calls).toBe(2);
  });

  test('a re-check that fails hides the entry', async () => {
    let ok = true;
    const { store, advance } = setup(async () => {
      if (!ok) throw new Error('boom');
      return true;
    });
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(true);
    ok = false;
    advance(61_000);
    store.sync('u1');
    await tick();
    expect(store.getSnapshot('u1')).toBe(false);
  });

  test('does not start two checks at once', async () => {
    const gate = deferred();
    let calls = 0;
    const { store } = setup(() => {
      calls += 1;
      return gate.promise;
    });
    store.sync('u1');
    store.sync('u1');
    await tick();
    store.sync('u1');
    await tick();
    expect(calls).toBe(1);
  });

  test('tells listeners when the answer changes', async () => {
    const { store } = setup(async () => true);
    let notified = 0;
    const off = store.subscribe(() => {
      notified += 1;
    });
    store.sync('u1');
    await tick();
    expect(notified).toBeGreaterThan(0);
    off();
    const before = notified;
    store.sync(null);
    expect(notified).toBe(before);
  });
});

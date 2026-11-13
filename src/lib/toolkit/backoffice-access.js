// ----------------------------------------------------------------------
// Does the signed-in person have back-office access? Used only to decide
// whether to SHOW the menu entry. The server still checks every request.
//
// Fail closed: the answer is "no" while pending, on 403, on any error, and
// for anybody else than the user it was asked for. Kept in memory only
// (no storage), so it cannot outlive a sign-out or a page reload.
// No imports, so it can be unit-tested.

export const ACCESS_TTL_MS = 5 * 60 * 1000;

/**
 * @param {object} options
 * @param {(userKey: string) => Promise<boolean>} options.check asks the server
 * @param {() => number} [options.now]
 * @param {number} [options.ttlMs]
 */
export function createAccessStore({ check, now = Date.now, ttlMs = ACCESS_TTL_MS }) {
  const listeners = new Set();
  let userKey = null;
  let allowed = false;
  let checkedAt = 0;
  let pending = false;
  let generation = 0;

  const emit = () => listeners.forEach((listener) => listener());

  function reset(nextKey) {
    generation += 1; // drops any answer still on its way
    userKey = nextKey;
    allowed = false;
    checkedAt = 0;
    pending = false;
  }

  function start() {
    const ticket = generation;
    pending = true;
    Promise.resolve()
      .then(() => check(userKey))
      .then((answer) => answer === true)
      .catch(() => false)
      .then((answer) => {
        if (ticket !== generation) return; // signed out or switched user meanwhile
        pending = false;
        checkedAt = now();
        if (allowed !== answer) {
          allowed = answer;
          emit();
        }
      });
  }

  return {
    /** Call with the signed-in user's id, or null when signed out. */
    sync(key) {
      const nextKey = key || null;
      if (nextKey !== userKey) {
        const wasAllowed = allowed;
        reset(nextKey);
        if (wasAllowed) emit();
      }
      if (!userKey || pending) return;
      if (!checkedAt || now() - checkedAt >= ttlMs) start();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** True only if the answer is a yes for exactly this user. */
    getSnapshot: (key) => Boolean(key) && key === userKey && allowed,
  };
}

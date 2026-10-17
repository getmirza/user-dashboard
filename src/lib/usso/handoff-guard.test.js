import { it, expect, describe } from 'bun:test';

import { createHandoffGuard } from './handoff-guard';

describe('createHandoffGuard', () => {
  it('lets the first claim of a code through', () => {
    const guard = createHandoffGuard();
    expect(guard.claim('abc')).toBe(true);
  });

  it('rejects a repeated claim of the same code (effect re-run / Strict Mode)', () => {
    const guard = createHandoffGuard();
    expect(guard.claim('abc')).toBe(true);
    expect(guard.claim('abc')).toBe(false);
    expect(guard.claim('abc')).toBe(false);
  });

  it('accepts a different code after an earlier one', () => {
    const guard = createHandoffGuard();
    expect(guard.claim('abc')).toBe(true);
    expect(guard.claim('def')).toBe(true);
  });

  it('never claims an empty code', () => {
    const guard = createHandoffGuard();
    expect(guard.claim('')).toBe(false);
    expect(guard.claim(null)).toBe(false);
    expect(guard.claim(undefined)).toBe(false);
  });

  it('keeps separate guards independent', () => {
    expect(createHandoffGuard().claim('abc')).toBe(true);
    expect(createHandoffGuard().claim('abc')).toBe(true);
  });
});

// eslint-disable-next-line import/no-unresolved -- bun's built-in test runner
import { test, expect } from 'bun:test';

import {
  previewText,
  formatDuration,
  formatSessionDate,
  sessionFilename,
} from './realtime-sessions';

test('formatDuration shows minutes and seconds with Persian digits', () => {
  expect(formatDuration(72.4)).toBe('۱:۱۲');
  expect(formatDuration(5)).toBe('۰:۰۵');
  expect(formatDuration(3725)).toBe('۱:۰۲:۰۵');
});

test('formatDuration is empty for missing or invalid values', () => {
  expect(formatDuration(null)).toBe('');
  expect(formatDuration(undefined)).toBe('');
  expect(formatDuration(-3)).toBe('');
  expect(formatDuration(Number.NaN)).toBe('');
});

test('previewText collapses whitespace and cuts long text on a word boundary', () => {
  expect(previewText('  سلام \n  دنیا ')).toBe('سلام دنیا');
  const long = `${'کلمه '.repeat(60)}`;
  const out = previewText(long, 40);
  expect(out.endsWith('…')).toBe(true);
  expect(out.length).toBeLessThanOrEqual(41);
  expect(out).not.toMatch(/\s…$/);
});

test('previewText handles empty input', () => {
  expect(previewText('')).toBe('');
  expect(previewText(null)).toBe('');
});

test('formatSessionDate renders a Persian-calendar date and ignores bad input', () => {
  expect(formatSessionDate('2026-10-17T10:00:00Z', 'UTC')).toContain('۱۴۰۵');
  expect(formatSessionDate('not a date')).toBe('');
  expect(formatSessionDate(null)).toBe('');
});

test('sessionFilename is stable and safe', () => {
  expect(sessionFilename({ uid: 'abc-123' }, 'txt')).toBe('mirza-session-abc-123.txt');
  expect(sessionFilename({ uid: '../x y' }, 'ogg')).toBe('mirza-session-x-y.ogg');
});

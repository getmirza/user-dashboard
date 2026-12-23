import { test, expect } from 'bun:test';

import { metrics, filtersFor, changeFilter, displayMetric } from './model';

test('unobserved rates remain distinct from zero and percentages are already scaled', () => {
  expect(displayMetric(null, '%')).toBe('—');
  expect(displayMetric(undefined, '%')).toBe('—');
  expect(displayMetric(0, '%')).toBe('۰٪');
  expect(displayMetric(21.3, '%')).toBe('۲۱٫۳٪');
});

test('filter choices preserve active values when a slice becomes empty', () => {
  expect(filtersFor({}, 'baseline_version', '2')).toEqual(['2']);
  expect(filtersFor({ app_version: ['1', '2'] }, 'baseline_version', '2')).toEqual(['1', '2']);
  expect(filtersFor({ os_major: [14] }, 'os_major', '14')).toEqual(['14']);
});

test('a baseline requires a distinct selected release', () => {
  expect(changeFilter({ days: '7' }, 'baseline_version', '1').baseline_version).toBe('');
  expect(changeFilter({ app_version: '2' }, 'baseline_version', '1').baseline_version).toBe('1');
  expect(
    changeFilter({ app_version: '2', baseline_version: '1' }, 'app_version', '1').baseline_version
  ).toBe('');
  expect(
    changeFilter({ app_version: '2', baseline_version: '1' }, 'app_version', '').baseline_version
  ).toBe('');
});

test('work durations distinguish missing, zero, fractional and multi-hour totals', () => {
  expect(displayMetric(null, 'duration')).toBe('—');
  expect(displayMetric(0, 'duration')).toBe('۰ ثانیه');
  expect(displayMetric(125, 'duration')).toBe('۱۲۵ میلی‌ثانیه');
  expect(displayMetric(3661000, 'duration')).toBe('۱ ساعت ۱ دقیقه ۱ ثانیه');
});

test('lead with undo, individual delete and voice return, separate from inferred fallback', () => {
  const keys = metrics.map(([key]) => key);
  expect(keys.slice(0, 3)).toEqual(['auto_undos', 'backspaces', 'voice_returns']);
  expect(keys).toContain('voice_fallback');
});

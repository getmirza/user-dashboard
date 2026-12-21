import { test, expect } from 'bun:test';

import { filtersFor, displayMetric } from './model';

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

import { test, expect } from 'bun:test';

import { labelOf, statusOption, STATUS_OPTIONS } from './labels';

test('a task stopped for lack of credit has its own label, apart from errors', () => {
  expect(labelOf(STATUS_OPTIONS, 'unfunded')).toBe('کمبود اعتبار');
  expect(statusOption('unfunded').color).not.toBe('error');
  expect(labelOf(STATUS_OPTIONS, 'error')).toBe('خطا');
});

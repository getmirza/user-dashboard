import { test, expect } from 'bun:test';

import { RUN_STATUS_OPTIONS } from '../labels';

// The API (ai-toolkit apps/backoffice/benchmarks.py RUN_STATUSES) sends only these.
test('every run status the API sends has a Persian label', () => {
  const values = RUN_STATUS_OPTIONS.map((o) => o.value).sort();
  expect(values).toEqual(['draft', 'verified']);
  expect(RUN_STATUS_OPTIONS.find((o) => o.value === 'draft').label).toBe('پیش‌نویس');
});

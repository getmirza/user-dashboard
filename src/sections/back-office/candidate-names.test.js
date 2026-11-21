import { test, expect } from 'bun:test';

import { withCandidateNames } from './candidate-names';

const labels = new Map([
  ['6afaffb87e823867340af6e0-a', 'نسخهٔ ۴'],
  ['6afaffb87e823867340af6e0-ab', 'نسخهٔ ۲'],
]);

test('hidden version ids in assistant text become the labels the judge sees', () => {
  expect(
    withCandidateNames(
      'تنها مدل 6afaffb87e823867340af6e0-a ساختار قابل قبولی دارد؛ 6afaffb87e823867340af6e0-ab نه.',
      labels
    )
  ).toBe('تنها مدل نسخهٔ ۴ ساختار قابل قبولی دارد؛ نسخهٔ ۲ نه.');
});

test('text without ids, empty text and missing labels stay as they are', () => {
  expect(withCandidateNames('همه خوانا هستند.', labels)).toBe('همه خوانا هستند.');
  expect(withCandidateNames('', labels)).toBe('');
  expect(withCandidateNames('6afa-a', undefined)).toBe('6afa-a');
});

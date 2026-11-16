import { test, expect } from 'bun:test';

import {
  kindOf,
  kindLabel,
  headingFor,
  verdictHint,
  scoreAxesFor,
  dimensionsFor,
  dimensionLabel,
  sourceTitleFor,
  verdictQuestion,
} from './labels';

test('a batch without a kind is a gist batch', () => {
  expect(kindOf(undefined)).toBe('gist');
  expect(kindOf(null)).toBe('gist');
  expect(kindOf('video')).toBe('gist');
  expect(kindOf('ocr')).toBe('ocr');
});

test('gist keeps its four dimensions and three scores', () => {
  expect(dimensionsFor('gist').map((d) => d.value)).toEqual([
    'faithfulness',
    'coverage',
    'coherence',
    'concision',
  ]);
  expect(scoreAxesFor('gist').map((a) => a.key)).toEqual(['faithfulness', 'coverage', 'concision']);
  expect(dimensionsFor(undefined)).toEqual(dimensionsFor('gist'));
});

test('ocr has its own four axes for the verdict and for the scores', () => {
  const keys = ['text_accuracy', 'tables', 'structure', 'completeness'];
  expect(dimensionsFor('ocr').map((d) => d.value)).toEqual(keys);
  expect(scoreAxesFor('ocr').map((a) => a.key)).toEqual(keys);
});

test('axis labels are Persian and every axis has one', () => {
  [...dimensionsFor('gist'), ...dimensionsFor('ocr'), ...scoreAxesFor('ocr')].forEach((x) => {
    expect(/[؀-ۿ]/.test(x.label)).toBe(true);
  });
  expect(dimensionLabel('tables')).toBe('جدول‌ها');
  expect(dimensionLabel('faithfulness')).toBe('صحت');
  expect(dimensionLabel('unknown_axis')).toBe('unknown_axis');
});

test('the question and hints follow the kind', () => {
  expect(verdictQuestion('ocr')).not.toBe(verdictQuestion('gist'));
  expect(verdictQuestion('ocr')).toContain('صفحه');
  expect(verdictHint('ocr')).toContain('جدول');
  expect(verdictHint('gist')).toContain('ایجاز');
  expect(sourceTitleFor('ocr')).toBe('تصویر صفحهٔ اصلی');
  expect(sourceTitleFor('gist')).toBe('متن منبع');
  expect(kindLabel('ocr')).toBe('بازشناسی متن (OCR)');
  expect(kindLabel('gist')).toBe('لب مطلب');
});

test('the batch list has a neutral heading; an open batch names its kind', () => {
  expect(headingFor(null).title).toBe('داوری منوال');
  expect(headingFor({ kind: 'ocr' }).title).toBe('داوری منوال بازشناسی متن');
  expect(headingFor({ kind: 'gist' }).title).toBe('داوری منوال لب مطلب');
  expect(headingFor({}).title).toBe('داوری منوال لب مطلب');
});

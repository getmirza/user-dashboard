import { test, expect } from 'bun:test';

import {
  niceMax,
  buildAxisScale,
  fmtShortJalali,
  buildCoinSeries,
  buildUserSeries,
  toTehranIsoDate,
  buildPromptPieSlices,
  tehranWindowStartUtcIso,
  buildTaskBreakdownSeries,
  bucketTimestampsByTehranDay,
} from './chart-data';

const SAMPLE_DATES = ['2026-12-05', '2026-12-06', '2026-12-07'];

test('toTehranIsoDate handles UTC midnight rollover into Tehran calendar day', () => {
  expect(toTehranIsoDate('2026-12-05T20:29:59Z')).toBe('2026-12-05');
  expect(toTehranIsoDate('2026-12-05T20:30:00Z')).toBe('2026-12-06');
  expect(toTehranIsoDate('2026-12-05T20:30:00')).toBe('2026-12-06');
  expect(toTehranIsoDate('not-a-date')).toBeNull();
  expect(toTehranIsoDate(null)).toBeNull();
});

test('tehranWindowStartUtcIso shifts Tehran 00:00 back to 20:30Z previous UTC day', () => {
  expect(tehranWindowStartUtcIso('2026-11-08')).toBe('2026-11-07T20:30:00.000Z');
  expect(tehranWindowStartUtcIso('')).toBeNull();
});

test('fmtShortJalali formats Gregorian day as short Jalali with Persian digits', () => {
  expect(fmtShortJalali('2026-12-07')).toBe('۰۹/۱۶');
  expect(fmtShortJalali('2026-11-08')).toBe('۰۸/۱۷');
  expect(fmtShortJalali('')).toBe('');
});

test('niceMax and buildAxisScale produce clean non-duplicate integer ticks for counts', () => {
  expect(niceMax(0)).toBe(4);
  expect(niceMax(0.75)).toBe(0.8);
  expect(niceMax(7)).toBe(8);
  expect(niceMax(125)).toBe(150);
  expect(niceMax(435.61)).toBe(500);

  expect(buildAxisScale(0, { integer: true })).toEqual({ maxY: 4, ticks: [0, 1, 2, 3, 4] });
  expect(buildAxisScale(1, { integer: true })).toEqual({ maxY: 2, ticks: [0, 1, 2] });
  expect(buildAxisScale(3, { integer: true })).toEqual({ maxY: 3, ticks: [0, 1, 2, 3] });
  expect(buildAxisScale(5, { integer: true })).toEqual({ maxY: 6, ticks: [0, 2, 4, 6] });
  expect(buildAxisScale(13, { integer: true })).toEqual({ maxY: 16, ticks: [0, 4, 8, 12, 16] });
  expect(buildAxisScale(125, { integer: true })).toEqual({
    maxY: 160,
    ticks: [0, 40, 80, 120, 160],
  });
  expect(buildAxisScale(435.61, { integer: false })).toEqual({
    maxY: 500,
    ticks: [0, 125, 250, 375, 500],
  });
});

test('buildCoinSeries folds secondary services into other and drops empty series', () => {
  const result = buildCoinSeries({
    dates: SAMPLE_DATES,
    coins: [10, 0, 5],
    coins_by_service: {
      transcribe: [8, 0, 2],
      ocr: [0, 0, 0],
      promptic: [1.5, 0, 1],
      youtube: [0.5, 0, 0],
      webpage: [0, 0, 2],
    },
    truncated: false,
  });

  expect(result.series.map((s) => s.key)).toEqual(['transcribe', 'promptic', 'other']);
  expect(result.series[2].values).toEqual([0.5, 0, 2]);
  expect(result.totals).toEqual([10, 0, 5]);
  expect(result.sum).toBe(15);
  expect(result.max).toBe(10);
  expect(result.truncated).toBe(false);
});

test('buildTaskBreakdownSeries keeps audio, image, top 4 prompts, other prompts, and web+youtube', () => {
  const result = buildTaskBreakdownSeries({
    dates: SAMPLE_DATES,
    tasks: {
      transcribe: [2, 5, 1],
      ocr: [1, 0, 2],
      promptic: [6, 2, 1],
      webpage: [0, 1, 0],
      youtube: [1, 0, 1],
    },
    prompts_daily: {
      cleanup: [3, 1, 1],
      structure: [2, 1, 1],
      summarize: [2, 0, 1],
      translate: [2, 0, 0],
      minutes: [0, 0, 1],
      quiz: [1, 0, 0],
    },
    prompt_totals: [
      { name: 'cleanup', count: 5 },
      { name: 'structure', count: 4 },
      { name: 'summarize', count: 3 },
      { name: 'translate', count: 2 },
      { name: 'minutes', count: 1 },
      { name: 'quiz', count: 1 },
    ],
  });

  expect(result.series.map((s) => s.key)).toEqual([
    'transcribe',
    'ocr',
    'prompt:cleanup',
    'prompt:structure',
    'prompt:summarize',
    'prompt:translate',
    'other_prompts',
    'web_youtube',
  ]);
  expect(result.series.find((s) => s.key === 'other_prompts').values).toEqual([1, 0, 1]);
  expect(result.series.find((s) => s.key === 'web_youtube').values).toEqual([1, 1, 1]);
  expect(result.totals).toEqual([14, 8, 8]);
  expect(result.total).toBe(30);
});

test('buildUserSeries uses USSO registrations, tracks totalReported/truncated, and falls back to new_active', () => {
  const daily = {
    dates: SAMPLE_DATES,
    users: { new_active: [2, 1, 0], returning: [3, 4, 2] },
  };

  expect(
    bucketTimestampsByTehranDay(['2026-12-05T20:30:00Z', '2026-12-07T01:00:00Z'], SAMPLE_DATES)
  ).toEqual([0, 1, 1]);

  const usso = buildUserSeries(daily, {
    ok: true,
    timestamps: ['2026-12-05T10:00:00Z', '2026-12-05T20:30:00Z'],
    total: 1250,
    truncated: true,
  });
  expect(usso.source).toBe('usso');
  expect(usso.series[0].label).toBe('ثبت‌نام روزانه');
  expect(usso.series[0].values).toEqual([1, 1, 0]);
  expect(usso.series[1].values).toEqual([3, 4, 2]);
  expect(usso.totalPrimary).toBe(2);
  expect(usso.totalReported).toBe(1250);
  expect(usso.truncated).toBe(true);
  expect(usso.avgReturning).toBe(3);

  const fallback = buildUserSeries(daily, { ok: false, truncated: true });
  expect(fallback.source).toBe('tasks');
  expect(fallback.series[0].label).toBe('کاربر تازه‌فعال');
  expect(fallback.series[0].values).toEqual([2, 1, 0]);
  expect(fallback.totalReported).toBe(3);
  expect(fallback.truncated).toBe(false);
});

test('buildPromptPieSlices folds tail beyond maxSlices into other and handles empty data', () => {
  expect(buildPromptPieSlices({ prompt_totals: [] })).toEqual({ total: 0, slices: [] });

  const pie = buildPromptPieSlices(
    {
      prompt_totals: [
        { name: 'cleanup', count: 50 },
        { name: 'structure', count: 20 },
        { name: 'summarize', count: 10 },
        { name: 'translate', count: 10 },
        { name: 'blog_article', count: 5 },
        { name: 'minutes', count: 3 },
        { name: 'quiz', count: 2 },
      ],
    },
    6
  );

  expect(pie.total).toBe(100);
  expect(pie.slices).toHaveLength(7);
  expect(pie.slices[0].label).toBe('پاک‌نویس');
  expect(pie.slices[4].label).toBe('مقاله‌ی وبلاگ');
  expect(pie.slices[6]).toMatchObject({
    key: 'other',
    label: 'سایر پرامپت‌ها',
    count: 2,
    percent: 2,
  });
});

import { fDate } from 'src/utils/format-time';

import { labelOf, PROMPT_OPTIONS, COIN_SERVICE_OPTIONS } from '../labels';

// ----------------------------------------------------------------------

const TEHRAN_OFFSET_MS = (3 * 60 + 30) * 60 * 1000;
const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

const COIN_SERVICE_ORDER = [
  { key: 'transcribe', color: '#075DF0' },
  { key: 'ocr', color: '#14C5E4' },
  { key: 'promptic', color: '#8E33FF' },
  { key: 'other', color: '#B45309' },
];

const PROMPT_PALETTE = ['#8E33FF', '#00A76F', '#B45309', '#E53935', '#007B55', '#7A0916'];

function toPersianDigits(text) {
  return String(text).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/** Convert an ISO timestamp (or naive UTC string) to YYYY-MM-DD in Asia/Tehran. */
export function toTehranIsoDate(value) {
  if (!value) return null;
  const text = String(value).trim();
  const normalized =
    /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(text) && !/(Z|[+-]\d{2}:?\d{2})$/i.test(text)
      ? `${text.replace(' ', 'T')}Z`
      : text;
  const ms = Date.parse(normalized);
  if (Number.isNaN(ms)) return null;
  return new Date(ms + TEHRAN_OFFSET_MS).toISOString().slice(0, 10);
}

/** Count ISO timestamps per calendar day aligned with `dates`. */
export function bucketTimestampsByTehranDay(timestamps, dates) {
  const counts = dates.map(() => 0);
  if (!Array.isArray(timestamps) || !dates.length) return counts;
  const indexByDate = new Map(dates.map((day, idx) => [day, idx]));
  for (const ts of timestamps) {
    const day = toTehranIsoDate(ts);
    if (!day) continue;
    const idx = indexByDate.get(day);
    if (idx !== undefined) counts[idx] += 1;
  }
  return counts;
}

/** UTC ISO instant corresponding to 00:00 Asia/Tehran on `firstDateStr` (YYYY-MM-DD). */
export function tehranWindowStartUtcIso(firstDateStr) {
  if (!firstDateStr) return null;
  const ms = Date.parse(`${firstDateStr}T00:00:00+03:30`);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/** Short Jalali date label (`MM/DD` in Persian digits) for chart axes. */
export function fmtShortJalali(isoDay) {
  if (!isoDay) return '';
  const formatted = fDate(`${isoDay}T12:00:00Z`, 'MM/DD');
  if (!formatted || formatted === 'Invalid date') return '';
  return toPersianDigits(formatted);
}

/** Clean upper Y-axis bound for a non-negative peak value. */
export function niceMax(value) {
  if (!Number.isFinite(value) || value <= 0) return 4;
  const exp = Math.floor(Math.log10(value));
  const mag = 10 ** exp;
  const ratio = value / mag;
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const chosen = steps.find((step) => step >= ratio) ?? 10;
  return Number((chosen * mag).toPrecision(12));
}

function niceIntStep(targetStep) {
  if (!Number.isFinite(targetStep) || targetStep <= 1) return 1;
  const exp = Math.floor(Math.log10(targetStep));
  const mag = 10 ** exp;
  const ratio = targetStep / mag;
  const steps = [1, 2, 3, 4, 5, 8, 10];
  const chosen = steps.find((step) => step >= ratio) ?? 10;
  return Math.round(chosen * mag);
}

/** Return `{ maxY, ticks }` with strictly increasing integer ticks when `integer` is true. */
export function buildAxisScale(peak, { integer = false } = {}) {
  if (!integer) {
    const maxY = niceMax(peak);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => Number((maxY * r).toPrecision(12)));
    return { maxY, ticks };
  }
  const safePeak = Number.isFinite(peak) && peak > 0 ? Math.ceil(peak) : 0;
  if (safePeak === 0) {
    return { maxY: 4, ticks: [0, 1, 2, 3, 4] };
  }
  const step = niceIntStep(Math.ceil(safePeak / 4));
  const tickCount = Math.max(2, Math.min(5, Math.ceil(safePeak / step)));
  const maxY = step * tickCount;
  const ticks = Array.from({ length: tickCount + 1 }, (_, idx) => idx * step);
  return { maxY, ticks };
}

function sumAll(values) {
  return values.reduce((acc, val) => acc + Number(val || 0), 0);
}

/** Stacked daily net coin series grouped by service. */
export function buildCoinSeries(daily) {
  const dates = Array.isArray(daily?.dates) ? daily.dates : [];
  const len = dates.length;
  const byService = daily?.coins_by_service || {};
  const serviceKeys = Object.keys(byService);
  const truncated = Boolean(daily?.truncated);

  if (!len) {
    return { dates: [], series: [], totals: [], sum: 0, max: 0, avg: 0, truncated };
  }

  let series = [];
  if (serviceKeys.length) {
    const primaryKeys = new Set(['transcribe', 'ocr', 'promptic']);
    const otherValues = Array.from({ length: len }, () => 0);
    for (const [key, arr] of Object.entries(byService)) {
      if (primaryKeys.has(key)) continue;
      for (let i = 0; i < len; i += 1) {
        otherValues[i] += Number(arr?.[i] || 0);
      }
    }
    series = COIN_SERVICE_ORDER.map(({ key, color }) => {
      const raw =
        key === 'other'
          ? otherValues
          : Array.from({ length: len }, (_, i) => Number(byService[key]?.[i] || 0));
      return {
        key,
        label: labelOf(COIN_SERVICE_OPTIONS, key),
        color,
        values: raw.map((v) => Math.round(v * 10000) / 10000),
      };
    }).filter((item) => item.values.some((v) => v > 0));
  } else if (Array.isArray(daily?.coins) && daily.coins.some((v) => v > 0)) {
    series = [
      {
        key: 'other',
        label: 'سکه',
        color: '#075DF0',
        values: dates.map((_, i) => Number(daily.coins[i] || 0)),
      },
    ];
  }

  const totals = dates.map((_, i) =>
    series.reduce((acc, item) => acc + Number(item.values[i] || 0), 0)
  );
  const sum = sumAll(totals);
  const max = totals.length ? Math.max(...totals) : 0;
  const avg = len ? sum / len : 0;

  return { dates, series, totals, sum, max, avg, truncated };
}

function sortedPromptEntries(daily) {
  if (Array.isArray(daily?.prompt_totals) && daily.prompt_totals.length) {
    return daily.prompt_totals
      .map((item) => ({ name: String(item.name || 'unknown'), count: Number(item.count || 0) }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }
  const promptsDaily = daily?.prompts_daily || {};
  return Object.entries(promptsDaily)
    .map(([name, arr]) => ({ name, count: sumAll(arr || []) }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Stacked daily task counts: audio, image, top 4 prompts, other prompts, web+youtube. */
export function buildTaskBreakdownSeries(daily) {
  const dates = Array.isArray(daily?.dates) ? daily.dates : [];
  const len = dates.length;
  const truncated = Boolean(daily?.truncated);
  if (!len) {
    return { dates: [], series: [], totals: [], total: 0, truncated };
  }

  const tasks = daily?.tasks || {};
  const promptsDaily = daily?.prompts_daily || {};
  const rankedPrompts = sortedPromptEntries(daily);
  const topPrompts = rankedPrompts.slice(0, 4);
  const restPrompts = rankedPrompts.slice(4);

  const candidates = [
    {
      key: 'transcribe',
      label: 'صوتی',
      color: '#075DF0',
      values: dates.map((_, i) => Number(tasks.transcribe?.[i] || 0)),
    },
    {
      key: 'ocr',
      label: 'تصویری',
      color: '#14C5E4',
      values: dates.map((_, i) => Number(tasks.ocr?.[i] || 0)),
    },
    ...topPrompts.map((entry, idx) => ({
      key: `prompt:${entry.name}`,
      label: labelOf(PROMPT_OPTIONS, entry.name),
      color: PROMPT_PALETTE[idx % PROMPT_PALETTE.length],
      values: dates.map((_, i) => Number(promptsDaily[entry.name]?.[i] || 0)),
    })),
  ];

  if (restPrompts.length) {
    const restValues = dates.map((_, i) =>
      restPrompts.reduce((acc, entry) => acc + Number(promptsDaily[entry.name]?.[i] || 0), 0)
    );
    candidates.push({
      key: 'other_prompts',
      label: 'سایر پرامپت‌ها',
      color: '#637381',
      values: restValues,
    });
  }

  const webYoutubeValues = dates.map(
    (_, i) => Number(tasks.webpage?.[i] || 0) + Number(tasks.youtube?.[i] || 0)
  );
  candidates.push({
    key: 'web_youtube',
    label: 'وب و یوتیوب',
    color: '#007B55',
    values: webYoutubeValues,
  });

  const series = candidates.filter((item) => item.values.some((v) => v > 0));
  const totals = dates.map((_, i) =>
    series.reduce((acc, item) => acc + Number(item.values[i] || 0), 0)
  );
  const total = sumAll(totals);

  return { dates, series, totals, total, truncated };
}

/** Side-by-side daily registered (USSO, else new_active fallback) and returning active users. */
export function buildUserSeries(daily, registrations) {
  const dates = Array.isArray(daily?.dates) ? daily.dates : [];
  const returning = dates.map((_, i) => Number(daily?.users?.returning?.[i] || 0));
  const useUsso = Boolean(registrations?.ok);

  const primary = useUsso
    ? {
        key: 'registered',
        label: 'ثبت‌نام روزانه',
        color: '#00A76F',
        values: bucketTimestampsByTehranDay(registrations.timestamps || [], dates),
      }
    : {
        key: 'new_active',
        label: 'کاربر تازه‌فعال',
        color: '#00A76F',
        values: dates.map((_, i) => Number(daily?.users?.new_active?.[i] || 0)),
      };

  const series = [
    primary,
    {
      key: 'returning',
      label: 'کاربر بازگشتی',
      color: '#075DF0',
      values: returning,
    },
  ];

  const totalPrimary = sumAll(primary.values);
  const totalReported = useUsso ? Number(registrations.total ?? totalPrimary) : totalPrimary;
  const avgReturning = dates.length ? sumAll(returning) / dates.length : 0;

  return {
    dates,
    series,
    totalPrimary,
    totalReported,
    avgReturning,
    source: useUsso ? 'usso' : 'tasks',
    truncated: Boolean(useUsso && registrations?.truncated),
  };
}

/** Donut/pie slices for prompt distribution (top `maxSlices` + `سایر پرامپت‌ها`). */
export function buildPromptPieSlices(daily, maxSlices = 6) {
  const ranked = sortedPromptEntries(daily);
  const total = ranked.reduce((acc, item) => acc + item.count, 0);
  if (!total) {
    return { total: 0, slices: [] };
  }

  const top = ranked.slice(0, maxSlices);
  const rest = ranked.slice(maxSlices);
  const items = top.map((entry, idx) => ({
    key: entry.name,
    label: labelOf(PROMPT_OPTIONS, entry.name),
    count: entry.count,
    color: PROMPT_PALETTE[idx % PROMPT_PALETTE.length],
  }));

  const restCount = rest.reduce((acc, item) => acc + item.count, 0);
  if (restCount > 0) {
    items.push({
      key: 'other',
      label: 'سایر پرامپت‌ها',
      count: restCount,
      color: '#637381',
    });
  }

  const slices = items.map((item) => {
    const share = item.count / total;
    return {
      ...item,
      share,
      percent: Math.round(share * 1000) / 10,
    };
  });

  return { total, slices };
}

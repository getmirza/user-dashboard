import { fmtNumber } from '../format';
import { APPS, AREAS, IMPACTS, describe } from './catalog';

// ----------------------------------------------------------------------
// Pure rules of the problems page: tabs, order, filters and the plain-language
// signs that help to decide. Tested in model.test.js.

/** Tab order. `open` needs a decision: nothing decided yet, or it came back. */
export const STATES = [
  { value: 'open', label: 'تصمیم می‌خواهد' },
  { value: 'fix', label: 'درست شود' },
  { value: 'later', label: 'بعداً' },
  { value: 'fixed', label: 'درست شد' },
  { value: 'ignore', label: 'مهم نیست' },
];

export const DECISIONS = [
  { value: 'fix', label: 'درست شود', hint: 'در فهرست اصلاح', color: 'error' },
  { value: 'later', label: 'بعداً', hint: 'فعلاً نگهش دار', color: 'warning' },
  { value: 'fixed', label: 'درست شد', hint: 'اگر برگشت خبر بده', color: 'success' },
  { value: 'ignore', label: 'مهم نیست', hint: 'دیگر نشان نده', color: 'inherit' },
];

/** Where the problem was met. Keyboard and bot never share a line or a number. */
export const SURFACES = [
  { value: 'keyboard', label: 'خطاهای کیبورد' },
  { value: 'bot', label: 'بات' },
  { value: 'other', label: 'قلم و بقیه' },
  { value: 'server', label: 'سرورهای مشترک' },
];

export const surfaceLabel = (value) =>
  SURFACES.find((surface) => surface.value === value)?.label ?? value;

export const PERIODS = [
  { value: 1, label: '۲۴ ساعت' },
  { value: 7, label: '۷ روز' },
  { value: 30, label: '۳۰ روز' },
];

const rank = Object.fromEntries(IMPACTS.map((impact, index) => [impact.value, index]));

export const impactOf = (value) => IMPACTS.find((impact) => impact.value === value);
export const areaLabel = (value) => AREAS.find((area) => area.value === value)?.label ?? value;
export const appsLabel = (apps = []) =>
  apps
    .filter((app) => app !== 'unknown')
    .map((app) => APPS[app] ?? app)
    .join('، ');

export const stateOf = (problem) =>
  problem.came_back || !problem.decision ? 'open' : problem.decision.state;

/** Rows as the page shows them: described and in order of harm. */
export function arrange(items = []) {
  return items
    .map((item) => ({
      ...item,
      ...describe(item),
      rawTitle: item.title,
      state: stateOf(item),
      // The same problem on other surfaces: one decision counts for all of them.
      elsewhere: items
        .filter((other) => other.key === item.key && other.surface !== item.surface)
        .map((other) => other.surface),
      back_anywhere: items.some((other) => other.key === item.key && other.came_back),
    }))
    .sort(
      (a, b) =>
        Number(b.came_back) - Number(a.came_back) ||
        b.people - a.people ||
        rank[a.impact] - rank[b.impact] ||
        b.count - a.count
    );
}

const plain = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/\u200c/g, ' ')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک');

export function filterRows(rows, { surface, area, impact, query }) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    if (row.surface !== surface) return false;
    if (area && row.area !== area) return false;
    if (impact && row.impact !== impact) return false;
    const text = plain(
      [row.title, row.felt, row.rawTitle, row.kind, ...row.reasons.map((r) => r.text)].join(' ')
    );
    return words.every((word) => text.includes(word));
  });
}

/** Problems of each surface that wait for a decision. */
export function countOpen(rows) {
  const counts = Object.fromEntries(SURFACES.map((surface) => [surface.value, 0]));
  rows.forEach((row) => {
    if (row.state === 'open') counts[row.surface] += 1;
  });
  return counts;
}

export function countStates(rows) {
  const counts = Object.fromEntries(STATES.map((state) => [state.value, 0]));
  rows.forEach((row) => {
    counts[row.state] += 1;
  });
  return counts;
}

/** The problem to open after a decision: the next one, or the one before the last. */
export function nextKey(rows, key) {
  const index = rows.findIndex((row) => row.key === key);
  return (rows[index + 1] ?? rows[index - 1])?.key ?? null;
}

const DAY = 86_400_000;

const newestVersion = (row) => row.versions.find((v) => !v.version?.includes('-'));

/** Short facts that change the decision, most important first. */
export function signs(row, { days, now = Date.now() } = {}) {
  const found = [];
  if (row.came_back) {
    found.push({ tone: 'error', text: 'گفته بودی درست شد، ولی دوباره دیده شده است.' });
  }
  if (row.elsewhere?.length) {
    found.push({
      tone: 'info',
      text: `در «${row.elsewhere.map(surfaceLabel).join('» و «')}» هم دیده شده است${row.back_anywhere && !row.came_back ? ' و آنجا بعد از «درست شد» برگشته' : ''}.`,
    });
  }
  if (days > 1 && row.first_seen && now - new Date(row.first_seen).getTime() < 2 * DAY) {
    found.push({ tone: 'warning', text: 'تازه است: اولین بار در دو روز اخیر دیده شده.' });
  }
  if (row.in_newest === true) {
    found.push({
      tone: 'warning',
      text: 'در تازه‌ترین نسخه‌ی عمومی که از آن گزارش داریم هم دیده شده است.',
    });
  }
  if (row.in_newest === false) {
    const last = newestVersion(row);
    found.push({
      tone: 'info',
      text: `در تازه‌ترین نسخه‌ی عمومی که از آن گزارش داریم دیده نشده${last ? `؛ آخرین بار در نسخه‌ی ${last.version}` : ''}. یا درست شده، یا هنوز کم کسی آن نسخه را دارد.`,
    });
  }
  if (row.unknown_count > 0 && row.source !== 'server') {
    found.push({
      tone: 'info',
      text: `${fmtNumber(row.unknown_count)} بار معلوم نیست برای چه کسی بوده؛ شاید افراد بیشتری درگیر باشند.`,
    });
  } else if (row.people === 1 && row.count >= 5) {
    found.push({
      tone: 'info',
      text: `همه‌ی ${fmtNumber(row.count)} بار برای یک نفر بوده است.`,
    });
  }
  return found;
}

/** Change in affected people against the same length of time before. */
export function trend(row) {
  const [now, before] =
    row.source === 'server' ? [row.count, row.previous_count] : [row.people, row.previous_people];
  if (before === null || before === undefined) return null;
  if (now === before) return { direction: 'same', text: 'مثل دوره‌ی قبل' };
  const unit = row.source === 'server' ? 'بار' : 'نفر';
  return {
    direction: now > before ? 'up' : 'down',
    text: `دوره‌ی قبل ${before ? `${fmtNumber(before)} ${unit}` : 'هیچ'}`,
  };
}

/** Text to hand the problem to an agent. No contact data and no user ids. */
export function agentBrief(row, { days, note, recent = [] }) {
  const lines = [
    `# ${row.title}`,
    row.felt,
    '',
    `- شناسه: ${row.key} (${row.rawTitle})`,
    `- ${days} روز اخیر: ${row.people} نفر، ${row.count} بار`,
    `- کجا: ${appsLabel(row.apps) || 'نامشخص'}`,
  ];
  if (row.versions.length) {
    lines.push(
      `- نسخه‌ها: ${row.versions
        .slice(0, 8)
        .map((v) => `${v.version} (${v.people} نفر)`)
        .join('، ')}`
    );
  }
  if (row.reasons.length) {
    lines.push('- متن گزارش‌ها:', ...row.reasons.map((r) => `  - ${r.count}× ${r.text}`));
  }
  const samples = recent
    .slice(0, 5)
    .map((r) => r.event_id ?? r.task_uid)
    .filter(Boolean);
  if (samples.length) lines.push(`- نمونه‌ها: ${samples.join(', ')}`);
  if (note) lines.push(`- یادداشت مالک: ${note}`);
  return lines.join('\n');
}

export function relativeTime(value, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - new Date(value).getTime()) / 60_000));
  if (minutes < 1) return 'همین حالا';
  if (minutes < 60) return `${fmtNumber(minutes)} دقیقه پیش`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${fmtNumber(hours)} ساعت پیش`;
  return `${fmtNumber(Math.round(hours / 24))} روز پیش`;
}

/** «۹ دی», in the reader's own time zone. */
export const dayLabel = (at) =>
  new Date(at).toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' });

/** Steps can be days older than the error: then the day is said too. */
export function stepTime(at, eventAt) {
  if (!at) return '';
  const time = new Date(at).toLocaleTimeString('fa-IR', { hour12: false });
  return dayLabel(at) === dayLabel(eventAt) ? time : `${dayLabel(at)}، ${time.slice(0, 5)}`;
}

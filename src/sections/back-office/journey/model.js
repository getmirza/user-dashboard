import { fmtNumber } from '../format';
import { impactOf } from '../problems/model';
import { APPS, describe, describeStep } from '../problems/catalog';
import { labelOf, PROMPT_OPTIONS, CHANNEL_OPTIONS, TASK_TYPE_OPTIONS } from '../labels';

// ----------------------------------------------------------------------
// Words and rules of the journey page. Input: items of
// /backoffice/journeys/{user} (ai-toolkit, app/apps/backoffice/journey.py).
// Tested in model.test.js.

const ZONE = 'Asia/Tehran'; // the server cuts the days there too

/** What a line means for the reader. `fix`: the person corrected or worked around something. */
export const TONES = {
  error: { color: 'error.main', label: 'خطا' },
  warning: { color: 'warning.main', label: 'مشکل کوچک' },
  fix: { color: 'info.main', label: 'اصلاح یا تغییر راه' },
  ok: { color: 'success.main', label: 'انجام شد' },
  quiet: { color: 'text.disabled', label: 'قدم' },
};

const REASONS = [
  [/no_speech/, 'صدایی شنیده نشد'],
  [/slow_open/, 'ارتباط زنده دیر باز شد'],
  [/no_open/, 'ارتباط زنده باز نشد'],
  [/stalled/, 'ارتباط وسط کار ایستاد'],
  [/behind/, 'سرور از سرعت حرف‌زدن عقب ماند'],
  [
    /Unable to resolve host|No address|ENETUNREACH|UnknownHost/i,
    'گوشی اینترنت نداشت یا سرور را پیدا نکرد',
  ],
  [/time-?d? ?out/i, 'جواب به‌موقع نرسید'],
  [/insufficient_quota|free_choice_declined/, 'اعتبار کافی نداشت'],
  [/dropped after \d+ days/, 'صدای ضبط‌شده چند روز به متن تبدیل نشد و برنامه پاکش کرد'],
  [/reset|abort|broken pipe|closed/i, 'ارتباط وسط کار قطع شد'],
  [/\b401\b|invalid_refresh_token/, 'ورود به حساب پذیرفته نشد'],
  [/interrupted_by_restart/, 'سرور وسط کار دوباره راه افتاد'],
];

/** A technical reason in plain words; null when it is not known. */
export const plainReason = (text) =>
  REASONS.find(([pattern]) => pattern.test(String(text ?? '')))?.[1] ?? null;

const seconds = (value) => (value ? `${fmtNumber(value, 0)} ثانیه` : null);
const join = (parts) => parts.filter(Boolean).join(' · ');
const ltr = (text) => `\u2066${text}\u2069`;
const versionOf = (item) => item.version && `نسخه‌ی ${ltr(item.version)}`;

const IMPACT_TONES = { lost: 'error', partial: 'warning', slow: 'warning', unknown: 'warning' };

function problemLine(item) {
  const found = describe({ ...item, kind: item.problem });
  return {
    tone: IMPACT_TONES[found.impact] ?? 'quiet',
    title: found.title,
    why: plainReason(item.detail) ?? found.felt,
    impact: impactOf(found.impact)?.label,
    raw: item.detail,
    id: item.event_id,
    // A server problem is named by its error text, which can hold a file name.
    briefTitle: item.source === 'server' ? 'خطای سرور' : found.title,
  };
}

const OUTCOMES = {
  ok: { tone: 'ok', title: 'دیکته کرد و متن رسید' },
  server_done: {
    tone: 'quiet',
    title: 'دیکته کرد',
    why: 'سرور کارش را تمام کرد. رسیدن متن به گوشی ثبت نشده است.',
  },
  partial: { tone: 'warning', title: 'دیکته کرد و متن مرتب‌نشده گرفت' },
  failed: { tone: 'error', title: 'دیکته کرد و متن نگرفت' },
  no_speech: { tone: 'error', title: 'دیکته کرد و میرزا صدایی نشنید' },
  cancelled: { tone: 'fix', title: 'دیکته را لغو کرد' },
  unknown: { tone: 'quiet', title: 'دیکته کرد', why: 'نتیجه‌ی آن ثبت نشده است.' },
};

const SLOW_MS = 5000;

function dictationLine(item) {
  const base = OUTCOMES[item.outcome] ?? OUTCOMES.unknown;
  const problems = item.problems.map(problemLine);
  const slow = item.outcome === 'ok' && item.wait_ms > SLOW_MS;
  const worst = problems.find((p) => p.tone === 'error') ?? problems[0];
  const why =
    base.why ??
    (item.trouble || worst ? (plainReason(item.reason) ?? worst?.why ?? null) : null) ??
    (slow ? `متن ${seconds(item.wait_ms / 1000)} بعد از تمام‌شدن حرف آمد.` : null);
  return {
    tone:
      ['ok', 'quiet'].includes(base.tone) && (slow || problems.some((p) => p.tone !== 'quiet'))
        ? 'warning'
        : base.tone,
    title: item.undone ? `${base.title} (اول لغو کرد و برگشت)` : base.title,
    why,
    meta: join([
      seconds(item.seconds) && `${seconds(item.seconds)} صدا`,
      item.characters && `متن ${fmtNumber(item.characters)} حرفی`,
      item.wait_ms && !slow && `انتظار ${fmtNumber(item.wait_ms / 1000, 1)} ثانیه`,
      item.stopped === 'enter' && 'با اینتر تمامش کرد',
      item.stopped === 'sent' && 'وسط ضبط پیام را فرستاد',
      item.path === 'phone' && 'خود گوشی نوشت',
      item.route === 'relay' && 'از راه سرور ایران',
      item.vpn && 'با فیلترشکن',
      versionOf(item),
    ]),
    raw: item.trouble ? item.reason : null,
    problems,
    task: item.task_uid && ['transcribe', item.task_uid],
  };
}

const NEXT_KEYS = {
  delete: 'اولین کارش پاک‌کردن بود.',
  letter: 'شروع به تایپ حرف کرد.',
  digit: 'عدد تایپ کرد.',
  punctuation: 'نقطه یا علامت گذاشت.',
  enter: 'اینتر زد.',
  space: 'فاصله زد.',
  symbols: 'صفحه‌ی علامت‌ها را باز کرد.',
};
const DURING = {
  recording: 'وسط ضبط از صدا به کلیدها رفت',
  finishing: 'منتظر متن نماند و به کلیدها رفت',
  cleaning: 'منتظر متن مرتب نماند و به کلیدها رفت',
  failed: 'بعد از خطای دیکته به کلیدها رفت',
};

function taskLine(item) {
  const name =
    item.type === 'promptic'
      ? labelOf(PROMPT_OPTIONS, item.prompt)
      : labelOf(TASK_TYPE_OPTIONS, item.type);
  const line = {
    meta: join([
      item.channel && labelOf(CHANNEL_OPTIONS, item.channel),
      seconds(item.seconds) && `فایل ${seconds(item.seconds)}`,
    ]),
    task: [item.type, item.uid],
  };
  if (!item.trouble) {
    const done = item.status === 'completed';
    return {
      ...line,
      tone: done ? 'ok' : 'quiet',
      title: done ? `${name}: انجام شد` : `${name}: ناتمام`,
    };
  }
  if (item.status === 'unfunded') {
    return { ...line, tone: 'warning', title: `${name}: اعتبار کم بود`, why: 'اعتبار کافی نداشت.' };
  }
  const found = describe({ source: 'task', kind: item.problem, title: name, task_type: item.type });
  return {
    ...line,
    tone: IMPACT_TONES[found.impact] ?? 'quiet',
    title: `${name}: ${found.title}`,
    why: plainReason(item.error) ?? found.felt,
    raw: item.error,
  };
}

// Steps in which the person takes back or works around what the app did.
const FIX_STEPS =
  /^(autocorrect_undone|offline_fallback_cancelled|processing_mode_changed|text_retry|sign_out|full_update_failed|auth_renewal_failed)\b/;

/** One item as a line, or null when it says nothing about the person. */
export function describeItem(item) {
  switch (item.kind) {
    case 'dictation':
      return dictationLine(item);
    case 'problem':
      return {
        ...problemLine(item),
        meta: join([APPS[item.app], versionOf(item), item.device && ltr(item.device)]),
      };
    case 'task':
      return taskLine(item);
    case 'to_keys':
      return {
        // Going to the keys after the text came is normal; deleting it is not.
        tone: DURING[item.during] || item.next === 'delete' ? 'fix' : 'quiet',
        title: DURING[item.during] ?? 'از صدا به کلیدها رفت',
        why: NEXT_KEYS[item.next] ?? null,
      };
    case 'route':
      return {
        tone: 'warning',
        title: 'راه ارتباطی دیکته بد کار کرد',
        why: plainReason(item.reason),
        meta: item.route === 'relay' ? 'دفعه‌ی بعد از راه سرور ایران' : '',
        raw: item.reason,
      };
    case 'purchase':
      return item.failed
        ? { tone: 'error', title: 'خرید اشتراک انجام نشد' }
        : { tone: 'quiet', title: 'خرید اشتراک را شروع کرد', why: 'موفق شدنش اینجا دیده نمی‌شود.' };
    case 'version':
      return { tone: 'quiet', title: `کیبورد ${ltr(item.version)} روی گوشی آمد` };
    case 'step': {
      const step = describeStep(item);
      return step && { tone: FIX_STEPS.test(item.text) ? 'fix' : 'quiet', title: step.text };
    }
    default:
      return null;
  }
}

/** Lines of a day; the same thing again and again becomes one line with a count. */
export function toLines(items = []) {
  const lines = [];
  items.forEach((item) => {
    const line = describeItem(item);
    if (!line) return;
    const last = lines.at(-1);
    const repeats =
      item.kind !== 'dictation' &&
      item.kind !== 'task' &&
      last?.kind === item.kind &&
      last.title === line.title &&
      last.why === line.why;
    if (repeats) {
      last.count += 1;
      last.until = item.at;
      return;
    }
    lines.push({ ...line, kind: item.kind, at: item.at, until: item.at, count: 1 });
  });
  return lines;
}

export const FILTERS = [
  { value: 'all', label: 'همه' },
  { value: 'signs', label: 'خطا و اصلاح' },
  { value: 'error', label: 'فقط خطا' },
];

export function filterLines(lines, filter) {
  if (filter === 'error') return lines.filter((l) => l.tone === 'error' || l.tone === 'warning');
  if (filter === 'signs') return lines.filter((l) => l.tone !== 'ok' && l.tone !== 'quiet');
  return lines;
}

const BREAK_MS = 30 * 60_000;

/** Silence before a line, as text, when it is long enough to be another sitting. */
export function pauseBefore(line, previous) {
  if (!previous) return null;
  const gap = new Date(line.at) - new Date(previous.until);
  if (gap < BREAK_MS) return null;
  const minutes = Math.round(gap / 60_000);
  if (minutes < 90) return `${fmtNumber(minutes)} دقیقه بعد`;
  return `${fmtNumber(Math.round(minutes / 60))} ساعت بعد`;
}

/** The day in a few sentences: what worked, what did not, what the person had to repair. */
export function dayFacts(items = []) {
  const count = (test) => items.filter(test).length;
  const dictations = items.filter((i) => i.kind === 'dictation');
  const outcomes = (...names) => dictations.filter((d) => names.includes(d.outcome)).length;
  const alone = (i) => i.kind === 'problem' && /^dictation_failed(?!\.raw_text)/.test(i.problem);
  const step = (name) => count((i) => i.kind === 'step' && i.text === name);
  const applied = step('autocorrect_applied');
  const undone = step('autocorrect_undone');
  const facts = [
    [dictations.length, 'quiet', 'دیکته'],
    [outcomes('ok'), 'ok', 'بار متن رسید'],
    [outcomes('failed', 'no_speech') + count(alone), 'error', 'بار متن نگرفت'],
    [outcomes('partial'), 'warning', 'بار متن مرتب‌نشده گرفت'],
    [outcomes('server_done', 'unknown'), 'quiet', 'بار رسیدن متن معلوم نیست'],
    [count((i) => i.kind === 'task' && i.trouble), 'error', 'کار ناموفق'],
    [count((i) => i.kind === 'problem' && !alone(i)), 'warning', 'گزارش خطای جدا از دیکته'],
    [
      count((i) => i.kind === 'to_keys' && describeItem(i).tone === 'fix'),
      'fix',
      'بار صدا را رها کرد یا متنش را پاک کرد',
    ],
    [outcomes('cancelled'), 'fix', 'بار دیکته را لغو کرد'],
    undone && {
      tone: 'fix',
      text: `${fmtNumber(undone)} بار اصلاح خودکار را برگرداند${applied ? ` (از ${fmtNumber(applied)} بار ثبت‌شده)` : ''}`,
    },
  ];
  return facts
    .map((fact) =>
      Array.isArray(fact)
        ? fact[0] > 0 && { tone: fact[1], text: `${fmtNumber(fact[0])} ${fact[2]}` }
        : fact
    )
    .filter(Boolean);
}

export const clock = (at) =>
  new Date(at).toLocaleTimeString('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: ZONE,
  });

/** «سه‌شنبه ۱ دی» for a date or a moment. */
export const dayName = (at) =>
  new Date(at).toLocaleDateString('fa-IR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: ZONE,
  });

/** YYYY-MM-DD of a moment in Tehran, as the server names the days. */
export const dayKey = (at) => new Date(at).toLocaleDateString('en-CA', { timeZone: ZONE });

// Free error text can hold a file name, so an agent gets the ids to look it up.
const idsOf = (line) => [
  line.task?.join(':'),
  ...[line, ...(line.problems ?? [])].filter((p) => p.id).map((p) => `گزارش ${p.id}`),
];

/** The day as text for an agent. No contact data, no user id, no raw error text. */
export function journeyBrief(lines, { date, facts }) {
  return [
    `# مسیر یک کاربر، ${dayName(date)} (${date}، ساعت تهران)`,
    ...facts.map((fact) => `- ${fact.text}`),
    '',
    ...lines.map((line) => {
      const times = line.count > 1 ? ` (${line.count} بار تا ${clock(line.until)})` : '';
      const extra = [line.why, line.meta, ...idsOf(line)].filter(Boolean).join(' | ');
      return `${clock(line.at)} ${line.briefTitle ?? line.title}${times}${extra ? ` | ${extra}` : ''}`;
    }),
  ].join('\n');
}

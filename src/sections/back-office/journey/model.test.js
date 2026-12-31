import { test, expect } from 'bun:test';

import {
  clock,
  dayKey,
  toLines,
  dayFacts,
  filterLines,
  pauseBefore,
  plainReason,
  describeItem,
  journeyBrief,
} from './model';

const at = (minute, second = 0) =>
  new Date(Date.UTC(2026, 11, 21, 10, minute, second)).toISOString();
const dictation = (over = {}) => ({
  kind: 'dictation',
  at: at(0),
  outcome: 'ok',
  trouble: false,
  problems: [],
  ...over,
});
const problem = (over = {}) => ({
  kind: 'problem',
  source: 'app',
  app: 'keyboard',
  problem: 'dictation_recovery_failed',
  title: 'dictation_recovery_failed',
  detail: 'Unable to resolve host "getmirza.ir"',
  at: at(0),
  trouble: true,
  ...over,
});
const step = (text, over = {}) => ({ kind: 'step', category: 'action', text, at: at(0), ...over });

test('a failed dictation says why in plain words and keeps the technical text apart', () => {
  const line = describeItem(
    dictation({
      outcome: 'failed',
      trouble: true,
      reason: 'whole_SocketTimeoutException',
      problems: [problem({ problem: 'dictation_failed.connection', detail: 'x' })],
    })
  );
  expect(line.tone).toBe('error');
  expect(line.why).toBe('جواب به‌موقع نرسید');
  expect(line.raw).toBe('whole_SocketTimeoutException');
  expect(line.problems).toHaveLength(1);
});

test('text that arrived late or with a report is not shown as a clean success', () => {
  expect(describeItem(dictation({ wait_ms: 7800 })).tone).toBe('warning');
  expect(describeItem(dictation({ wait_ms: 7800 })).why).toContain('۸ ثانیه');
  expect(describeItem(dictation({ wait_ms: 900 })).tone).toBe('ok');
  expect(describeItem(dictation({ problems: [problem({ problem: 'dictation_slow' })] })).tone).toBe(
    'warning'
  );
});

test('a dictation known only from the server does not claim the text arrived', () => {
  const line = describeItem(dictation({ outcome: 'server_done' }));
  expect(line.title).not.toContain('رسید');
  expect(line.why).toContain('ثبت نشده');
});

test('a repeated report is one line with its count; dictations stay apart', () => {
  const lines = toLines([
    problem({ at: at(1) }),
    problem({ at: at(2) }),
    // A step that says nothing must not split the repeats.
    step('keyboard_speed', { at: at(3) }),
    problem({ at: at(4) }),
    dictation({ at: at(5) }),
    dictation({ at: at(6) }),
  ]);
  expect(lines.map((l) => l.count)).toEqual([3, 1, 1]);
  expect(lines[0].until).toBe(at(4));
});

test('the filters keep errors, and what the person had to repair', () => {
  const lines = toLines([
    dictation(),
    step('autocorrect_undone'),
    step('app_open'),
    problem(),
    { kind: 'to_keys', at: at(1), during: 'failed', next: 'delete' },
  ]);
  expect(filterLines(lines, 'error').map((l) => l.kind)).toEqual(['problem']);
  expect(filterLines(lines, 'signs').map((l) => l.kind)).toEqual(['step', 'problem', 'to_keys']);
  expect(filterLines(lines, 'all')).toHaveLength(5);
});

test('the day facts count failures and repairs', () => {
  const texts = dayFacts([
    dictation(),
    dictation({ outcome: 'no_speech', trouble: true }),
    step('autocorrect_applied'),
    step('autocorrect_applied'),
    step('autocorrect_undone'),
    { kind: 'to_keys', at: at(1), during: 'idle', next: 'letter' },
    { kind: 'to_keys', at: at(1), during: 'idle', next: 'delete' },
  ]).map((f) => f.text);
  expect(texts).toEqual([
    '۲ دیکته',
    '۱ بار متن رسید',
    '۱ بار متن نگرفت',
    '۱ بار صدا را رها کرد یا متنش را پاک کرد',
    '۱ بار اصلاح خودکار را برگرداند (از ۲ بار ثبت‌شده)',
  ]);
  expect(dayFacts([])).toEqual([]);
});

test('a long silence starts a new sitting', () => {
  const line = (minute) => ({ at: at(minute), until: at(minute) });
  expect(pauseBefore(line(20), line(0))).toBeNull();
  expect(pauseBefore(line(45), line(0))).toBe('۴۵ دقیقه بعد');
  expect(pauseBefore(line(45), undefined)).toBeNull();
});

test('a task is named, and lack of credit is not an error of ours', () => {
  const task = { kind: 'task', type: 'promptic', prompt: 'summarize', uid: 'a', at: at(0) };
  expect(describeItem({ ...task, status: 'completed' }).title).toBe('خلاصه: انجام شد');
  expect(describeItem({ ...task, status: 'unfunded', trouble: true }).tone).toBe('warning');
  const failed = describeItem({
    ...task,
    status: 'error',
    trouble: true,
    problem: 'task.whatever',
    error: 'boom',
  });
  expect([failed.tone, failed.raw]).toEqual(['error', 'boom']);
});

test('unknown reasons and unknown kinds never break the page', () => {
  expect(plainReason('something new')).toBeNull();
  expect(plainReason(null)).toBeNull();
  expect(describeItem({ kind: 'new', at: at(0) })).toBeNull();
  expect(describeItem(dictation({ outcome: 'new' })).tone).toBe('quiet');
});

test('times are Tehran times', () => {
  expect(clock('2026-12-21T21:00:00Z')).toBe('۰۰:۳۰');
  expect(dayKey('2026-12-21T21:00:00Z')).toBe('2026-12-22');
});

test('the text for an agent has the day, the facts and the report id', () => {
  const lines = toLines([problem({ event_id: 'e1' })]);
  const text = journeyBrief(lines, { date: '2026-12-21', facts: dayFacts([problem()]) });
  expect(text).toContain('2026-12-21');
  expect(text).toContain('گزارش e1');
  const server = toLines([problem({ source: 'server', title: 'No such file: secret.pdf' })]);
  expect(journeyBrief(server, { date: '2026-12-21', facts: [] })).not.toContain('secret');
  // Free error text can hold a file name.
  expect(text).not.toContain('Unable to resolve host');
});

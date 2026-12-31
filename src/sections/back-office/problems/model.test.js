import { test, expect } from 'bun:test';

import { describe, describeStep } from './catalog';
import {
  signs,
  trend,
  nextKey,
  arrange,
  stepTime,
  countOpen,
  filterRows,
  agentBrief,
  countStates,
} from './model';

const row = (over = {}) => ({
  key: 'app:dictation_slow',
  surface: 'keyboard',
  source: 'app',
  kind: 'dictation_slow',
  title: 'dictation_slow',
  apps: ['keyboard'],
  count: 1,
  people: 1,
  previous_people: 0,
  previous_count: 0,
  first_seen: '2026-12-01T00:00:00Z',
  versions: [],
  in_newest: null,
  reasons: [],
  decision: null,
  came_back: false,
  ...over,
});

test('more people come before more repeats, and a problem that came back is first', () => {
  const rows = arrange([
    row({ key: 'loud', count: 90, people: 1 }),
    row({ key: 'wide', count: 7, people: 7 }),
    row({ key: 'back', came_back: true, decision: { state: 'fixed' } }),
  ]);
  expect(rows.map((r) => r.key)).toEqual(['back', 'wide', 'loud']);
  expect(countStates(rows).open).toBe(3);
});

test('with the same people, a lost result comes before a slow one', () => {
  const rows = arrange([
    row({ key: 'slow', count: 50 }),
    row({ key: 'lost', kind: 'keyboard_closed' }),
  ]);
  expect(rows.map((r) => r.key)).toEqual(['lost', 'slow']);
});

test('keyboard and bot are apart, and a shared problem says one decision counts for both', () => {
  const rows = arrange([
    row({ key: 'k' }),
    row({ key: 'task:x', source: 'task', kind: 'task.x', apps: ['keyboard'] }),
    row({ key: 'task:x', source: 'task', kind: 'task.x', apps: ['bale'], surface: 'bot' }),
    row({ key: 'done', surface: 'bot', decision: { state: 'fix' } }),
  ]);
  const keys = (surface) =>
    filterRows(rows, { surface, area: '', impact: '', query: '' }).map((r) => r.key);
  expect(keys('keyboard').sort()).toEqual(['k', 'task:x']);
  expect(keys('bot').sort()).toEqual(['done', 'task:x']);
  expect(countOpen(rows)).toEqual({ keyboard: 2, bot: 1, other: 0, server: 0 });
  const said = (key) =>
    signs(
      rows.find((r) => r.key === key && r.surface === 'keyboard'),
      { days: 7 }
    )
      .map((s) => s.text)
      .join();
  expect(said('task:x')).toContain('«بات»');
  expect(said('k')).not.toContain('هم دیده شده است');
});

test('a problem that came back on the bot is known on the keyboard line too', () => {
  const fixed = { source: 'task', kind: 'task.x', key: 'task:x', decision: { state: 'fixed' } };
  const rows = arrange([row(fixed), row({ ...fixed, surface: 'bot', came_back: true })]);
  const keyboard = rows.find((r) => r.surface === 'keyboard');
  expect(keyboard.back_anywhere).toBe(true);
  expect(keyboard.state).toBe('fixed');
  expect(
    signs(keyboard, { days: 7 })
      .map((s) => s.text)
      .join()
  ).toContain('برگشته');
});

test('server errors stay apart, and search ignores the half space', () => {
  const rows = arrange([
    row({ kind: 'offline_engine_load_failed', key: 'a' }),
    row({ source: 'server', surface: 'server', kind: 'server', title: 'ReadTimeout', key: 's' }),
  ]);
  const pick = (options) =>
    filterRows(rows, { area: '', impact: '', query: '', ...options }).map((r) => r.key);
  expect(pick({ surface: 'keyboard' })).toEqual(['a']);
  expect(pick({ surface: 'server' })).toEqual(['s']);
  expect(pick({ surface: 'keyboard', query: 'دیکته ی آفلاین' })).toEqual(['a']);
});

test('an unknown name is still shown, with its raw text', () => {
  const found = describe(row({ kind: 'brand_new', title: 'brand_new' }));
  expect(found.title).toBe('brand_new');
  expect(found.known).toBe(false);
});

test('old versions only is said with the last public version that had it', () => {
  const texts = signs(
    row({ in_newest: false, versions: [{ version: '1.2.15-alpha1' }, { version: '1.2.11' }] }),
    { days: 7 }
  ).map((s) => s.text);
  expect(texts.join()).toContain('1.2.11');
  expect(texts.join()).not.toContain('alpha');
});

test('"all for one person" is not said when some reports have no person', () => {
  const texts = (over) =>
    signs(row({ count: 9, ...over }), { days: 7 })
      .map((s) => s.text)
      .join();
  expect(texts({ unknown_count: 0 })).toContain('برای یک نفر');
  expect(texts({ unknown_count: 3 })).not.toContain('برای یک نفر');
});

test('no trend without a full period before', () => {
  expect(trend(row({ previous_people: null }))).toBeNull();
  expect(trend(row({ people: 4, previous_people: 2 })).direction).toBe('up');
});

test('after a decision the next row opens, and the one before the last at the end', () => {
  const rows = [{ key: 'a' }, { key: 'b' }];
  expect(nextKey(rows, 'a')).toBe('b');
  expect(nextKey(rows, 'b')).toBe('a');
  expect(nextKey([{ key: 'a' }], 'a')).toBeNull();
});

test('the text for an agent holds no user id', () => {
  const [problem] = arrange([row({ reasons: [{ text: 'late', count: 3 }] })]);
  const text = agentBrief(problem, {
    days: 7,
    note: 'زودتر',
    recent: [{ event_id: 'e1', user_id: 'secret-user' }],
  });
  expect(text).toContain('e1');
  expect(text).toContain('زودتر');
  expect(text).not.toContain('secret-user');
});

test('steps show what the person did and hide technical lines', () => {
  expect(describeStep({ category: 'action', text: 'app_open' }).text).toBe('برنامه باز شد');
  expect(describeStep({ category: 'log', text: 'engine: loaded' })).toBeNull();
  expect(
    describeStep({ category: 'network.event', text: 'NETWORK_CAPABILITIES_CHANGED wifi vpn=True' })
      .text
  ).toBe('اینترنت: وای‌فای، با فیلترشکن');
});

test('a step from another day says the day, one from the same day only the time', () => {
  const event = '2026-12-30T12:00:00Z';
  expect(stepTime('2026-12-30T11:59:00Z', event)).not.toContain('دی');
  expect(stepTime('2026-12-27T12:00:00Z', event)).toContain('دی');
  expect(stepTime(null, event)).toBe('');
});

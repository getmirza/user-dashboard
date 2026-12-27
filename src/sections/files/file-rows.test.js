import { test, expect } from 'bun:test';

import {
  fileType,
  buildRows,
  groupRows,
  sizeBucket,
  NO_LIBRARY,
  ALL_LIBRARIES,
  filterAndSort,
  mediaUidOfRef,
} from './file-rows';

const UID_A = '0197f464-46c8-72a1-8b23-0819b8622a01';
const UID_B = '0197f464-46c8-72a1-8b23-0819b8622a02';
const UID_C = '0197f464-46c8-72a1-8b23-0819b8622a03';
const NOW = new Date('2026-12-27T12:00:00');
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const libraries = [
  { id: 'main', name: 'کتابخانهٔ اصلی', is_default: true, archived: false },
  { id: 'work', name: 'جلسات کاری', is_default: false, archived: false },
];
const files = [
  {
    uid: UID_A,
    filename: 'voice.ogg',
    content_type: 'audio/ogg',
    size: 2 * 1024 ** 2,
    created_at: '2026-12-27T08:00:00',
  },
  {
    uid: UID_B,
    filename: 'گزارش ۱۰.docx',
    content_type: DOCX,
    size: 20_000,
    created_at: '2026-12-20T08:00:00',
  },
  {
    uid: UID_C,
    filename: 'گزارش ۹.docx',
    content_type: DOCX,
    size: 200 * 1024 ** 2,
    created_at: '2025-01-01T08:00:00',
  },
];
const source = (over) => ({
  id: 's1',
  library_id: 'work',
  kind: 'recording',
  title: 'جلسه‌ی دوشنبه',
  media_ref: `https://getmirza.ir/api/media/v1/f/${UID_A}/voice.ogg`,
  created_at: '2026-12-27T08:00:00',
  deleted: false,
  ...over,
});
const link = source({
  id: 's2',
  library_id: 'main',
  kind: 'link',
  title: '',
  media_ref: null,
  url: 'https://x.ir/a',
  created_at: '2026-12-26T08:00:00',
});
const rows = buildRows({ files, sources: [source(), link], libraries });
const view = (over) =>
  filterAndSort(
    rows,
    { library: ALL_LIBRARIES, sortBy: 'date', sortDir: 'desc', ...over },
    { now: NOW }
  );
const names = (list) => list.map((r) => r.name);

test('types are short categories, never the raw content type', () => {
  expect(fileType({ filename: 'a', content_type: DOCX })).toBe('word');
  expect(fileType({ filename: 'a.pdf', content_type: 'application/octet-stream' })).toBe('pdf');
  expect(fileType({ filename: 'a', content_type: 'text/plain' })).toBe('text');
  expect(fileType({ filename: 'x', is_directory: true })).toBe('folder');
  expect(fileType({ filename: 'x', content_type: 'application/x-unknown' })).toBe('other');
});

test('a phone recording detected as 3gpp video is audio by its extension', () => {
  expect(fileType({ filename: 'rec.m4a', content_type: 'video/3gpp' })).toBe('audio');
});

test('media references of every stored shape resolve to the file id', () => {
  expect(mediaUidOfRef(`media:${UID_A}`)).toBe(UID_A);
  expect(mediaUidOfRef(`http://media:8000/api/media/v1/f/${UID_A}`)).toBe(UID_A);
  expect(mediaUidOfRef(null)).toBeNull();
});

test('a file in a library is one row, with the library title and the file size', () => {
  expect(rows).toHaveLength(4);
  const row = rows.find((r) => r.file?.uid === UID_A);
  expect(row).toMatchObject({
    name: 'جلسه‌ی دوشنبه',
    libraryId: 'work',
    type: 'audio',
    size: 2 * 1024 ** 2,
  });
});

test('repeat jobs on one file in one library do not repeat the file', () => {
  const twice = buildRows({ files, sources: [source(), source({ id: 's9' })], libraries });
  expect(twice.filter((r) => r.file?.uid === UID_A)).toHaveLength(1);
});

test('deleted sources leave the file outside the libraries', () => {
  const after = buildRows({ files, sources: [source({ deleted: true })], libraries });
  expect(after.find((r) => r.file?.uid === UID_A).libraryId).toBeNull();
});

test('an item whose file is not in the account has no size and no file', () => {
  const [row] = buildRows({ files: [], sources: [source()], libraries });
  expect(row).toMatchObject({ file: null, size: null, type: 'audio' });
});

test('library choice: one library, all, or outside every library', () => {
  expect(names(view({ library: 'work' }))).toEqual(['جلسه‌ی دوشنبه']);
  expect(view({ library: NO_LIBRARY })).toHaveLength(2);
  expect(view({})).toHaveLength(4);
});

test('names sort by number, and rows with no size stay last both ways', () => {
  expect(names(view({ type: 'word', sortBy: 'name', sortDir: 'asc' }))).toEqual([
    'گزارش ۹.docx',
    'گزارش ۱۰.docx',
  ]);
  expect(view({ sortBy: 'size', sortDir: 'asc' }).at(-1).type).toBe('link');
  expect(view({ sortBy: 'size', sortDir: 'desc' }).at(-1).type).toBe('link');
});

test('filters: type, size, date and search', () => {
  expect(view({ type: 'link' })).toHaveLength(1);
  expect(names(view({ size: 'huge' }))).toEqual(['گزارش ۹.docx']);
  expect(view({ date: '1' })).toHaveLength(1);
  expect(view({ date: '7' })).toHaveLength(2);
  expect(view({ date: '30' })).toHaveLength(3);
  expect(view({ search: 'جلسه ي' })).toHaveLength(1); // Arabic ya, no half-space
  expect(view({ search: '10' })).toHaveLength(1); // Latin digits find Persian ones
  expect(view({ search: 'voice.ogg' })).toHaveLength(1); // the file's own name too
});

test('size buckets have clear edges', () => {
  expect(sizeBucket(null)).toBe('none');
  expect(sizeBucket(1024 ** 2 - 1)).toBe('small');
  expect(sizeBucket(1024 ** 2)).toBe('medium');
  expect(sizeBucket(100 * 1024 ** 2)).toBe('huge');
});

const keys = (groupBy, over) =>
  groupRows(view(over), groupBy, {
    now: NOW,
    locale: 'en-US',
    libraries,
    sortBy: over?.sortBy,
    sortDir: over?.sortDir,
  }).map((g) => g.key);

test('groups keep every row and come in a sensible order', () => {
  expect(keys('date')).toEqual(['today', 'yesterday', 'month', 'January 2025']);
  expect(keys('library')).toEqual(['main', 'work', NO_LIBRARY]);
  expect(keys('size')).toEqual(['huge', 'medium', 'small', 'none']);
  const groups = groupRows(view({}), 'type', { now: NOW, locale: 'en-US', libraries });
  expect(groups.flatMap((g) => g.rows)).toHaveLength(4);
});

test('a row with a broken date goes last instead of breaking the page', () => {
  const broken = [...rows, { ...rows[0], key: 'x', date: 'nope' }];
  const groups = groupRows(broken, 'date', { now: NOW, locale: 'en-US', libraries });
  expect(groups.at(-1).key).toBe('—');
});

test('sorting by the grouped field turns the groups around', () => {
  expect(keys('size', { sortBy: 'size', sortDir: 'asc' })).toEqual([
    'small',
    'medium',
    'huge',
    'none',
  ]);
  expect(keys('date', { sortBy: 'date', sortDir: 'asc' })[0]).toBe('January 2025');
});

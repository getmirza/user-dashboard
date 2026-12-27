// Pure logic of the files page: join files with library items, then filter,
// sort and group them. No React and no network here.

const MB = 1024 ** 2;
const DAY = 86_400_000;

export const ALL_LIBRARIES = 'all';
export const NO_LIBRARY = 'none';

/** Also the order of the groups and of the type filter. */
export const TYPES = [
  'folder',
  'audio',
  'video',
  'image',
  'pdf',
  'word',
  'excel',
  'powerpoint',
  'text',
  'link',
  'archive',
  'other',
];
export const SIZES = ['huge', 'large', 'medium', 'small', 'none'];
/** Days back, today included. */
export const DATES = ['1', '7', '30', '365'];

// ---- Type ------------------------------------------------------------------

const EXTENSIONS = {
  audio: 'ogg oga opus mp3 wav m4a aac flac amr wma',
  video: 'mp4 mov mkv webm avi 3gp',
  image: 'png jpg jpeg gif webp svg bmp ico heic',
  pdf: 'pdf',
  word: 'doc docx odt rtf',
  excel: 'xls xlsx csv ods',
  powerpoint: 'ppt pptx odp',
  text: 'txt md markdown srt vtt json',
  archive: 'zip rar 7z tar gz bz2',
};
const TYPE_BY_EXTENSION = Object.fromEntries(
  Object.entries(EXTENSIONS).flatMap(([type, list]) => list.split(' ').map((ext) => [ext, type]))
);
const TYPE_BY_MIME = [
  [/^audio\//, 'audio'],
  [/^video\//, 'video'],
  [/^image\//, 'image'],
  [/pdf/, 'pdf'],
  [/wordprocessingml|msword|opendocument\.text|rtf/, 'word'],
  [/spreadsheetml|ms-excel|opendocument\.spreadsheet|csv/, 'excel'],
  [/presentationml|ms-powerpoint|opendocument\.presentation/, 'powerpoint'],
  [/^text\/|subrip|json/, 'text'],
  [/zip|x-tar|x-rar|7z/, 'archive'],
];
const TYPE_BY_KIND = { recording: 'audio', voice: 'audio', link: 'link', text: 'text' };

/**
 * Short category of a file. The extension wins over the detected content type:
 * phone recordings (m4a) are often detected as video/3gpp.
 */
export function fileType(file) {
  if (file.is_directory) return 'folder';
  const ext = /\.([a-z0-9]+)$/i.exec(file.filename || '')?.[1]?.toLowerCase();
  if (TYPE_BY_EXTENSION[ext]) return TYPE_BY_EXTENSION[ext];
  const mime = (file.content_type || '').toLowerCase();
  return TYPE_BY_MIME.find(([pattern]) => pattern.test(mime))?.[1] ?? 'other';
}

// ---- Rows ------------------------------------------------------------------

/** File id inside a library item's address (`media:<id>`, or a media URL). */
export function mediaUidOfRef(ref) {
  return /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i.exec(ref || '')?.[0].toLowerCase() ?? null;
}

/**
 * One row for each library item, plus one for each file no library item uses.
 * Several items may point at the same file (the job was run again): one row.
 */
export function buildRows({ files, sources, libraries }) {
  const fileByUid = new Map(files.map((file) => [file.uid, file]));
  const known = new Set(libraries.map((library) => library.id));
  const used = new Set();
  const rows = new Map();

  sources.forEach((source) => {
    if (source.deleted || !known.has(source.library_id)) return;
    const uid = mediaUidOfRef(source.media_ref);
    const file = fileByUid.get(uid) ?? null;
    if (file) used.add(uid);
    const key = uid ? `${source.library_id}:${uid}` : source.id;
    // Sources come oldest change first, so the newest title wins.
    rows.set(key, {
      key,
      name: source.title || file?.filename || source.url || '',
      type:
        source.kind === 'link' || !file ? (TYPE_BY_KIND[source.kind] ?? 'other') : fileType(file),
      size: file ? file.size : null,
      date: source.created_at,
      libraryId: source.library_id,
      url: source.url || null,
      file,
    });
  });

  files.forEach((file) => {
    if (used.has(file.uid)) return;
    rows.set(file.uid, {
      key: file.uid,
      name: file.filename || '',
      type: fileType(file),
      size: file.is_directory ? null : file.size,
      date: file.created_at,
      libraryId: null,
      url: null,
      file,
    });
  });

  return [...rows.values()];
}

// ---- Filter and sort -------------------------------------------------------

/** Same text for different keyboards: Arabic letters, half-space, digits, case. */
function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\s]+/g, ' ')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function sizeBucket(size) {
  if (size === null || size === undefined) return 'none';
  if (size < MB) return 'small';
  if (size < 10 * MB) return 'medium';
  if (size < 100 * MB) return 'large';
  return 'huge';
}

/** Whole local days between the row's day and today: 0 today, 1 yesterday. */
function daysAgo(date, now) {
  const day = (value) => new Date(value).setHours(0, 0, 0, 0);
  return Math.round((day(now) - day(date)) / DAY);
}

const collator = new Intl.Collator('fa', { numeric: true, sensitivity: 'base' });

export const SORT_VALUE = {
  name: (row) => normalize(row.name) || null,
  type: (row) => TYPES.indexOf(row.type),
  size: (row) => row.size,
  date: (row) => new Date(row.date).getTime() || null,
};

export function filterAndSort(rows, view, { now = new Date() } = {}) {
  const { library = ALL_LIBRARIES, type, size, date, search, sortBy, sortDir } = view;
  const needle = normalize(search).trim();

  const kept = rows.filter(
    (row) =>
      (library === ALL_LIBRARIES || (row.libraryId ?? NO_LIBRARY) === library) &&
      (!type || row.type === type) &&
      (!size || sizeBucket(row.size) === size) &&
      (!date || daysAgo(row.date, now) < Number(date)) &&
      (!needle || normalize(`${row.name} ${row.file?.filename ?? ''}`).includes(needle))
  );

  const value = SORT_VALUE[sortBy];
  const sign = sortDir === 'asc' ? 1 : -1;
  const values = new Map(kept.map((row) => [row, value(row)]));
  return kept.sort((a, b) => {
    const x = values.get(a);
    const y = values.get(b);
    // No value (a link has no size) goes last in both directions.
    if (x === null || y === null) return (x === null) - (y === null);
    return sign * (typeof x === 'string' ? collator.compare(x, y) : x - y);
  });
}

// ---- Group -----------------------------------------------------------------

function dateGroup(row, now, locale) {
  if (Number.isNaN(new Date(row.date).getTime())) return '—';
  const days = daysAgo(row.date, now);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return 'week';
  if (days < 30) return 'month';
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' }).format(
    new Date(row.date)
  );
}

/**
 * Split sorted rows into groups; rows keep their order. Groups follow the sort
 * direction when the table is sorted by the grouped field.
 */
export function groupRows(rows, groupBy, { now = new Date(), locale, libraries, sortBy, sortDir }) {
  const libraryOrder = [...libraries.map((library) => library.id), NO_LIBRARY];
  const by = {
    // [group key, order of the group in its natural direction]
    library: (row) => {
      const key = row.libraryId ?? NO_LIBRARY;
      return [key, libraryOrder.indexOf(key)];
    },
    type: (row) => [row.type, TYPES.indexOf(row.type)],
    size: (row) => [sizeBucket(row.size), SIZES.indexOf(sizeBucket(row.size))],
    date: (row) => [dateGroup(row, now, locale), daysAgo(row.date, now)],
    name: (row) => {
      const first = [...normalize(row.name).trim()][0] ?? '';
      return [/\p{L}/u.test(first) ? first.toUpperCase() : '#', first];
    },
  }[groupBy];

  const groups = new Map();
  rows.forEach((row) => {
    const [key, order] = by(row);
    if (!groups.has(key)) groups.set(key, { key, order, rows: [] });
    groups.get(key).rows.push(row);
  });

  // Natural order is newest, largest, first letter; these are what the
  // descending (date, size) and ascending (name, type) sorts mean.
  const natural = groupBy === 'date' || groupBy === 'size' ? 'desc' : 'asc';
  const sign = sortBy === groupBy && sortDir !== natural ? -1 : 1;
  const last = (group) =>
    (groupBy === 'size' && group.key === 'none') ||
    (groupBy === 'name' && group.key === '#') ||
    (groupBy === 'date' && group.key === '—');
  return [...groups.values()].sort(
    (a, b) =>
      last(a) - last(b) ||
      sign * (typeof a.order === 'string' ? collator.compare(a.order, b.order) : a.order - b.order)
  );
}

// ----------------------------------------------------------------------
// Problems page: pure helpers for grouping and filtering. The server gathers
// the problems from judging; this file only decides how they are shown.

export const KINDS = [
  { value: 'ocr', label: 'بازشناسی متن' },
  { value: 'gist', label: 'لب مطلب' },
  { value: 'listening', label: 'شنیداری' },
];

export const FILTERS = [
  { value: 'open', label: 'باز' },
  { value: 'resolved', label: 'حل‌شده' },
  { value: 'all', label: 'همه' },
];

export const GROUPINGS = [
  { value: 'system', label: 'بر اساس سیستم' },
  { value: 'category', label: 'بر اساس نوع ایراد' },
];

export const HIDDEN_SYSTEM = 'نام سیستم تا پایان داوری پنهان است';
export const NO_SYSTEM = 'همهٔ نسخه‌ها';
export const NO_CATEGORY = 'نوع مشخص نشده';

export const ORIGIN_LABELS = { judge: 'شما', assistant: 'دستیار' };

/** The heading an item is listed under. */
export function groupLabel(item, by) {
  if (by === 'category') return item.category || NO_CATEGORY;
  if (item.hidden) return HIDDEN_SYSTEM;
  return item.system_label || item.system || NO_SYSTEM;
}

// Headings with no real name (hidden, no system, no type) go last.
const LAST = new Set([HIDDEN_SYSTEM, NO_SYSTEM, NO_CATEGORY]);

/**
 * Items that pass `filter`, grouped under their heading. Groups with more
 * open problems come first; inside a group, open ones come first.
 */
export function groupProblems(items, by, filter) {
  const shown = items.filter((i) => filter === 'all' || i.status === filter);
  const groups = new Map();
  shown.forEach((item) => {
    const label = groupLabel(item, by);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(item);
  });
  const open = (list) => list.filter((i) => i.status === 'open').length;
  return [...groups.entries()]
    .map(([label, list]) => ({
      label,
      open: open(list),
      items: [...list].sort((a, b) => Number(b.status === 'open') - Number(a.status === 'open')),
    }))
    .sort(
      (a, b) =>
        Number(LAST.has(a.label)) - Number(LAST.has(b.label)) ||
        b.open - a.open ||
        b.items.length - a.items.length ||
        a.label.localeCompare(b.label, 'fa')
    );
}

/** How many problems are open and how many resolved. */
export function countStatus(items) {
  const open = items.filter((i) => i.status === 'open').length;
  return { open, resolved: items.length - open, all: items.length };
}

/** Problems still without a type; the assistant button only helps when this is above zero. */
export function untyped(items) {
  return items.filter((i) => !i.category).length;
}

/** The item after a saved change; a type set by hand is marked as the judge's. */
export function applyChange(item, change) {
  const next = { ...item };
  if (change.status) next.status = change.status;
  if (change.category !== undefined) {
    next.category = change.category || null;
    next.category_by = change.category ? 'judge' : null;
  }
  return next;
}

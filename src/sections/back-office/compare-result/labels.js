// Persian labels and small helpers for the blind judging UI.

export const VERDICTS = [
  { value: 'A', label: 'A بهتر است' },
  { value: 'B', label: 'B بهتر است' },
  { value: 'tie', label: 'هم‌ارز' },
  { value: 'both_bad', label: 'هر دو نامناسب' },
  { value: 'insufficient', label: 'قابل قضاوت نیست' },
];

export const DIMENSIONS = [
  { value: 'faithfulness', label: 'صحت' },
  { value: 'coverage', label: 'پوشش ضروری' },
  { value: 'coherence', label: 'انسجام' },
  { value: 'concision', label: 'ایجاز' },
];

export const SCORE_AXES = [
  { key: 'faithfulness', label: 'صحت' },
  { key: 'coverage', label: 'پوشش ضروری' },
  { key: 'concision', label: 'ایجاز' },
];

const FAMILIES = {
  narrative: 'روایی',
  meeting: 'جلسه',
  argumentative: 'استدلالی',
  persian_news: 'خبر فارسی',
  persian_feature: 'گزارش و تحلیل فارسی',
  persian_wiki: 'مقالهٔ توضیحی فارسی',
  persian_story: 'داستان فارسی',
};

const LANGS = { fa: 'فارسی', en: 'انگلیسی' };

export function familyLabel(family) {
  return FAMILIES[family] || family || '؟';
}

export function langLabel(lang) {
  return LANGS[lang] || lang || '؟';
}

export function verdictLabel(value) {
  return VERDICTS.find((v) => v.value === value)?.label || value || '—';
}

export function dimensionLabel(value) {
  return DIMENSIONS.find((d) => d.value === value)?.label || value || '—';
}

export function faNumber(n) {
  if (n === null || n === undefined) return '—';
  return Number(n).toLocaleString('fa-IR');
}

/** Fisher–Yates shuffle; returns a new array. */
export function shuffle(items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(href);
}

// Persian labels and small helpers for the blind judging UI.

export const VERDICTS = [
  { value: 'A', label: 'A بهتر است' },
  { value: 'B', label: 'B بهتر است' },
  { value: 'tie', label: 'هم‌ارز' },
  { value: 'both_bad', label: 'هر دو نامناسب' },
  { value: 'insufficient', label: 'قابل قضاوت نیست' },
];

// Batch kinds: "gist" is the original (summaries as text); "ocr" compares page
// readings (source = page picture, candidates = Markdown + rebuilt page picture).
const KINDS = {
  gist: {
    label: 'لب مطلب',
    sourceTitle: 'متن منبع',
    dimensions: [
      { value: 'faithfulness', label: 'صحت' },
      { value: 'coverage', label: 'پوشش ضروری' },
      { value: 'coherence', label: 'انسجام' },
      { value: 'concision', label: 'ایجاز' },
    ],
    scoreAxes: [
      { key: 'faithfulness', label: 'صحت' },
      { key: 'coverage', label: 'پوشش ضروری' },
      { key: 'concision', label: 'ایجاز' },
    ],
    question: 'کدام نسخه حرف تعیین‌کنندهٔ متن را بهتر منتقل می‌کند و برداشت غلط نمی‌سازد؟',
    hint: 'ترتیب قضاوت: ۱) صحت ۲) پوشش ضروری ۳) ایجاز. نسخهٔ بلندتر یا خوش‌نثرتر خودبه‌خود برنده نیست.',
    reasonLabel: 'دلیل (یک جمله با شاهد: کدام جمله غلط یا جاافتاده بود)',
  },
  ocr: {
    label: 'بازشناسی متن (OCR)',
    sourceTitle: 'تصویر صفحهٔ اصلی',
    dimensions: [
      { value: 'text_accuracy', label: 'دقت متن' },
      { value: 'tables', label: 'جدول‌ها' },
      { value: 'structure', label: 'ساختار و ترتیب خواندن' },
      { value: 'completeness', label: 'کامل بودن' },
    ],
    scoreAxes: [
      { key: 'text_accuracy', label: 'دقت متن' },
      { key: 'tables', label: 'جدول‌ها' },
      { key: 'structure', label: 'ساختار و ترتیب' },
      { key: 'completeness', label: 'کامل بودن' },
    ],
    question: 'کدام نسخه صفحهٔ اصلی را درست‌تر و کامل‌تر بازسازی کرده است؟',
    hint: 'صفحهٔ اصلی را کنار هر نسخه بسنجید: ۱) دقت کلمه‌ها و عددها ۲) جدول‌ها ۳) ساختار و ترتیب خواندن ۴) چیزی جا نیفتاده یا اضافه نشده باشد. نسخهٔ پرزرق‌وبرق‌تر خودبه‌خود برنده نیست.',
    reasonLabel: 'دلیل (یک جمله با شاهد: کدام قسمت صفحه غلط، جاافتاده یا اضافه بود)',
  },
};

/** Unknown or missing kinds are gist: batches stored before kinds existed. */
export function kindOf(kind) {
  return kind === 'ocr' ? 'ocr' : 'gist';
}

export const kindLabel = (kind) => KINDS[kindOf(kind)].label;
export const sourceTitleFor = (kind) => KINDS[kindOf(kind)].sourceTitle;
export const dimensionsFor = (kind) => KINDS[kindOf(kind)].dimensions;
export const scoreAxesFor = (kind) => KINDS[kindOf(kind)].scoreAxes;
export const verdictQuestion = (kind) => KINDS[kindOf(kind)].question;
export const verdictHint = (kind) => KINDS[kindOf(kind)].hint;
export const reasonLabelFor = (kind) => KINDS[kindOf(kind)].reasonLabel;

// Kept for callers written before kinds existed (gist).
export const DIMENSIONS = KINDS.gist.dimensions;
export const SCORE_AXES = KINDS.gist.scoreAxes;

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
  const all = [...KINDS.gist.dimensions, ...KINDS.ocr.dimensions];
  return all.find((d) => d.value === value)?.label || value || '—';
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

/** Page heading: neutral on the batch list, named after the kind inside a batch. */
export function headingFor(detail) {
  if (!detail) {
    return {
      title: 'داوری منوال',
      subtitle: 'بک‌آفیس · مقایسهٔ جفتی بدون دیدن نام سیستم‌ها: لب مطلب و بازشناسی متن (OCR)',
    };
  }
  return kindOf(detail.kind) === 'ocr'
    ? {
        title: 'داوری منوال بازشناسی متن',
        subtitle:
          'بک‌آفیس · مقایسهٔ جفتی روش‌ها و مدل‌های OCR روی صفحه‌های واقعی بدون دیدن نام سیستم‌ها',
      }
    : {
        title: 'داوری منوال لب مطلب',
        subtitle: 'بک‌آفیس · مقایسهٔ جفتی روش‌های تولید لب مطلب بدون دیدن نام سیستم‌ها',
      };
}

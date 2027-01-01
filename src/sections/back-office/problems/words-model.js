import { fmtNumber } from '../format';

// ----------------------------------------------------------------------
// Pure rules of the keyboard's words: the five ways the keyboard did not do
// what the person wanted. Tested in words-model.test.js.

export const KINDS = [
  {
    value: 'restored',
    label: 'اصلاح ما را برگرداند',
    hint: 'کیبورد کلمه را عوض کرد و کاربر کلمه‌ی خودش را پس گرفت.',
  },
  {
    value: 'never',
    label: 'پیشنهادی ندادیم',
    hint: 'کلمه‌ی کوتاه (کمتر از ۵ حرف) که تا آخر در پیشنهادها نیامد.',
  },
  {
    value: 'swipe',
    label: 'سوایپ را نفهمیدیم',
    hint: 'کاربر کلمه‌ی سوایپ‌شده را پاک کرد و کلمه‌ی دیگری گذاشت.',
  },
  {
    value: 'voice',
    label: 'از صدا رفت سراغ دکمه‌ها',
    hint: 'کاربر بعد از حرف‌زدن، متن ما را با دکمه‌ها عوض کرد یا چیزی از صدا درنیامده بود.',
  },
  {
    value: 'late',
    label: 'کلمه را تا آخر تایپ کرد',
    hint: 'کاربر ۵ حرف یا بیشتر زد و کلمه‌اش هنوز در پیشنهادها نبود.',
  },
];

const VIA = {
  pick: 'از پیشنهادها برداشت',
  swipe: 'دوباره سوایپ کرد',
  typed: 'با دکمه نوشت',
};
export const viaLabel = (via) => VIA[via] ?? via;

// What «چند بار» and «از چند تا» count for a kind. A kind that is not here is not
// counted by the released keyboards: the page says so and never shows a zero.
export const COUNTED = {
  restored: { missed: 'اصلاح برگردانده‌شده', of: 'اصلاح خودکار' },
  swipe: { missed: 'سوایپی که کاربر دوباره زد، با دکمه نوشت یا از پیشنهادها عوض کرد', of: 'سوایپ' },
  voice: {
    missed: 'دیکته‌ای که نشد، لغو شد یا متنش فوری پاک شد و کاربر تا ۵ ثانیه بعد با دکمه نوشت',
    of: 'دیکته',
  },
};

const FEW = 30;

/** «۱۹٪», or null when there was nothing to fall short of. */
export function shareOf({ missed, of }) {
  return of ? `${fmtNumber((missed / of) * 100, 0)}٪` : null;
}

/** A share of a handful of tries says little; the page marks it. */
export const isFew = ({ of }) => of > 0 && of < FEW;

/** «۳۵ اصلاح از ۹۷۰» as a share, or null when nothing was corrected. */
export function restoreShare({ corrections, kinds }) {
  if (!corrections.count) return null;
  const share = Math.round((kinds.restored.count / corrections.count) * 100);
  return `از هر ۱۰۰ اصلاح خودکار، ${fmtNumber(share)} تا را کاربر برگردانده است (${fmtNumber(kinds.restored.count)} از ${fmtNumber(corrections.count)}).`;
}

const plain = (text) =>
  String(text ?? '')
    .replace(/\u200c/g, ' ')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .toLowerCase();

const WORD_FIELDS = ['typed', 'suggested', 'word', 'written', 'chosen', 'before', 'after'];

export function searchItems(items, query) {
  const wanted = plain(query).trim();
  if (!wanted) return items;
  return items.filter((item) => WORD_FIELDS.some((field) => plain(item[field]).includes(wanted)));
}

/** The changed middle of two texts, cut at word borders: [same, changed, same]. */
export function changedPart(before, after) {
  const a = before.split(/(\s+)/);
  const b = after.split(/(\s+)/);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let end = 0;
  while (
    end < a.length - start &&
    end < b.length - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  ) {
    end += 1;
  }
  const cut = (parts) => [
    parts.slice(0, start).join(''),
    parts.slice(start, parts.length - end).join(''),
    parts.slice(parts.length - end).join(''),
  ];
  return { before: cut(a), after: cut(b) };
}

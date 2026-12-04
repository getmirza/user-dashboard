// Public download page for the full Mirza keyboard (getmirza.ir/keyboard/).
// Copy approved by the owner on 2026-12-04 («فعلا منتشر کن»). Only claims the app makes.
// No price here: prices live on /pricing/.

export const KEYBOARD_PAGE_URL = 'https://getmirza.ir/keyboard/';
export const KEYBOARD_APK_URL = 'https://getmirza.ir/app/keyboard-full/mirza-keyboard.apk';
export const KEYBOARD_LATEST_URL = 'https://getmirza.ir/app/keyboard-full/latest.json';

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const toFa = (text) => String(text).replace(/\d/g, (d) => FA_DIGITS[d]);

// latest.json → "نسخه‌ی ۱٫۰٫۳۶" and "۴۸ مگابایت"; anything missing or malformed is left out.
export function releaseFacts(latest) {
  const facts = [];
  const version = latest?.latest_version;
  if (typeof version === 'string' && /^\d+(\.\d+)*$/.test(version)) {
    facts.push(`نسخه‌ی ${toFa(version).replace(/\./g, '٫')}`);
  }
  const bytes = Number(latest?.size_bytes);
  if (Number.isFinite(bytes) && bytes > 0) {
    facts.push(`${toFa(Math.round(bytes / 1e6))} مگابایت`);
  }
  facts.push('اندروید ۸ و بالاتر');
  return facts;
}

export const KEYBOARD_PAGE = {
  title: 'کیبرد فارسی میرزا برای اندروید | دانلود',
  description:
    'کیبرد کامل فارسی و انگلیسی برای اندروید با دیکته‌ی فارسی: آنلاین با یک هفته رایگان و آفلاین همیشه رایگان روی خود گوشی.',
  h1: 'کیبرد فارسی میرزا',
  lead: 'کیبرد کامل فارسی و انگلیسی برای اندروید. به‌جای تایپ، فارسی حرف بزنید؛ میرزا می‌نویسد.',
  download: 'دانلود برای اندروید',
  modesTitle: 'دو راه برای دیکته',
  modes: [
    {
      title: 'آنلاین',
      tag: 'یک هفته رایگان',
      text: 'بهترین کیفیت، با نقطه‌گذاری و متن مرتب. با ورود به حساب، یک هفته رایگان.',
    },
    {
      title: 'آفلاین',
      tag: 'همیشه رایگان',
      free: true,
      text: 'بدون حساب و بدون اینترنت، روی خود گوشی. فقط یک بار باید دانلود شود.',
    },
  ],
  featuresTitle: 'کیبرد کامل',
  features: [
    { title: 'پیشنهاد کلمه', text: 'فارسی و انگلیسی، همان بالای کیبرد.' },
    { title: 'تایپ کشیدنی', text: 'انگشت را روی حرف‌ها بکشید تا کلمه نوشته شود.' },
    { title: 'کلیپ‌بورد', text: 'متن‌های کپی‌شده دم دست است و می‌شود نگهشان داشت.' },
    { title: 'بازنویسی با یک لمس', text: 'متن نوشته‌شده را مرتب‌تر و خواناتر کنید.' },
  ],
  installTitle: 'نصب در سه قدم',
  install: [
    'دکمه‌ی «دانلود برای اندروید» را بزنید و فایل را باز کنید.',
    'اگر گوشی پرسید، اجازه‌ی نصب از این منبع را بدهید.',
    'برنامه را باز کنید؛ خودش قدم‌به‌قدم کیبرد را روشن می‌کند.',
  ],
  faqTitle: 'پرسش‌های رایج',
  faq: [
    {
      q: 'نسخه‌های بعدی را چطور بگیرم؟',
      a: 'خود برنامه نسخه‌ی تازه را خبر می‌دهد و با یک لمس به‌روز می‌شود.',
    },
    {
      q: 'برای دیکته‌ی آفلاین حساب لازم است؟',
      a: 'نه. آفلاین بدون حساب و همیشه رایگان است.',
    },
    {
      q: 'صدای من کجا می‌رود؟',
      a: 'در آفلاین، از گوشی بیرون نمی‌رود. در آنلاین، برای نوشتن به سرور میرزا فرستاده می‌شود. جزئیات در حریم خصوصی کیبرد.',
      privacyLink: true,
    },
    { q: 'آیفون هم دارد؟', a: 'فعلاً فقط اندروید.' },
  ],
};

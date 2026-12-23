const number = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 });

export function displayMetric(value, unit = '') {
  if (!Number.isFinite(value)) return '—';
  if (unit === 'duration') {
    if (value > 0 && value < 1000) return displayMetric(value, ' میلی‌ثانیه');
    const hours = Math.floor(value / 3600000);
    const minutes = Math.floor(value / 60000) % 60;
    const seconds = (value % 60000) / 1000;
    return [
      hours && displayMetric(hours, ' ساعت'),
      minutes && displayMetric(minutes, ' دقیقه'),
      displayMetric(seconds, ' ثانیه'),
    ]
      .filter(Boolean)
      .join(' ');
  }
  return number.format(value) + (unit === '%' ? '٪' : unit);
}

export const features = {
  swipe: 'سوایپ',
  voice: 'دیکته',
  auto: 'اصلاح خودکار',
  suggest: 'پیشنهاد',
  typing: 'تایپ دستی',
};

export const filters = {
  days: 'بازه',
  app_version: 'نسخه',
  baseline_version: 'نسخه‌ی مرجع',
  language: 'زبان',
  device: 'نوع دستگاه',
  model: 'مدل دستگاه',
  network_type: 'نوع شبکه',
  os_major: 'نسخه‌ی سیستم‌عامل',
  context: 'نوع ورودی',
  feature: 'قابلیت در فهرست مشکلات',
};

export function filtersFor(options, key, selected) {
  if (key === 'days') return ['1', '7', '14'];
  if (key === 'feature') return Object.keys(features);
  const values = options[key === 'baseline_version' ? 'app_version' : key] ?? [];
  return [...new Set([...values.map(String), selected].filter(Boolean))];
}

export const metrics = [
  ['auto_undos', 'برگرداندن اصلاح میرزا'],
  ['backspaces', 'تعداد اقدام‌های حذف'],
  ['voice_returns', 'بازگشت از دیکته به کلیدها'],
  ['quality', 'کیفیت از ۱۰۰'],
  ['friction', 'اصطکاک از ۱۰۰'],
  ['effort', 'تلاش دستی در هر نشست'],
  ['work_ms', 'کل زمان کار فعال', 'duration'],
  ['active_ms', 'زمان فعال تایپ دستی', 'duration'],
  ['action_count', 'تعداد اقدام‌های ثبت‌شده'],
  ['deletes_per_100', 'حذف به‌ازای ۱۰۰ نویسه‌ی تایپ‌شده'],
  ['switches', 'تغییر روش ورود'],
  ['corrections', 'تعداد اصلاح‌ها'],
  ['action_score', 'مجموع امتیاز اقدام‌ها'],
  ['coverage', 'پوشش نتیجه‌ی سوایپ', '%'],
  ['swipe_success', 'موفقیت سوایپ', '%'],
  ['suggest_accept', 'پذیرش پیشنهاد', '%'],
  ['auto_reversal', 'لغو اصلاح خودکار', '%'],
  ['voice_fallback', 'تایپ جبرانی پس از دیکته', '%'],
  ['manual_correction', 'اصلاح دستی', '%'],
  ['swipe_ms', 'تأخیر سوایپ', ' میلی‌ثانیه'],
  ['voice_ms', 'تأخیر دیکته', ' میلی‌ثانیه'],
  ['sessions', 'نشست‌ها'],
  ['windows', 'بازه‌های ثبت‌شده'],
];

export const labels = {
  auto_reversed: 'لغو اصلاح خودکار',
  swipe_failed: 'سوایپ ناموفق',
  swipe_corrected: 'تغییر پیشنهاد سوایپ',
  swipe_deleted: 'حذف نتیجه‌ی سوایپ',
  swipe_retry: 'تلاش دوباره برای سوایپ',
  swipe_manual: 'تایپ پس از سوایپ',
  voice_failed: 'شکست دیکته',
  voice_cancel: 'لغو دیکته',
  voice_manual: 'تایپ پس از دیکته',
  voice_retry: 'تکرار دیکته',
  del_after_voice: 'حذف پس از دیکته',
  del_after_suggest: 'حذف پس از پیشنهاد',
  suggest_missing: 'نبود پیشنهاد',
  delete_bursts: 'حذف پیاپی',
  rewrites: 'حذف و تایپ دوباره',
  quick_fixes: 'اصلاح سریع',
  long_pauses: 'مکث طولانی',
  voice_slow: 'تأخیر دیکته',
  high: 'زیاد',
  medium: 'متوسط',
  low: 'کم',
  new: 'تازه',
  regression: 'افت کیفیت',
  recurring: 'تکرارشونده',
  observed: 'مشاهده‌شده',
};

export function changeFilter(values, key, value) {
  const next = { ...values, [key]: value };
  if (!next.app_version || next.app_version === next.baseline_version) next.baseline_version = '';
  return next;
}

export const networkLabels = {
  wifi: 'وای‌فای',
  cellular: 'اینترنت همراه',
  other: 'سایر',
  unknown: 'نامشخص',
};

// ----------------------------------------------------------------------
// Persian labels for back-office values. Keys match the API literals
// (ai-toolkit app/apps/backoffice/schemas.py and benchmark folder names).

export const CHANNEL_OPTIONS = [
  { value: 'telegram', label: 'تلگرام' },
  { value: 'bale', label: 'بله' },
  { value: 'web', label: 'وب' },
  { value: 'app', label: 'برنامهٔ قلم' },
  { value: 'extension', label: 'افزونه' },
  { value: 'api', label: 'API' },
];

export const TASK_TYPE_OPTIONS = [
  { value: 'transcribe', label: 'تبدیل گفتار به متن' },
  { value: 'ocr', label: 'استخراج متن از تصویر' },
  { value: 'promptic', label: 'پرامپتیک' },
  { value: 'webpage', label: 'صفحهٔ وب' },
  { value: 'youtube', label: 'یوتیوب' },
];

export const STATUS_OPTIONS = [
  { value: 'draft', label: 'پیش‌نویس', color: 'default' },
  { value: 'init', label: 'آماده‌سازی', color: 'default' },
  { value: 'processing', label: 'در حال انجام', color: 'info' },
  { value: 'completed', label: 'انجام‌شده', color: 'success' },
  { value: 'error', label: 'خطا', color: 'error' },
  { value: 'unfunded', label: 'کمبود اعتبار', color: 'warning' },
  { value: 'cancelled', label: 'لغو‌شده', color: 'warning' },
];

export const SORT_OPTIONS = [
  { value: 'coins_used', label: 'سکهٔ مصرفی' },
  { value: 'task_count', label: 'تعداد تسک' },
  { value: 'last_active', label: 'آخرین فعالیت' },
];

export const PERIOD_OPTIONS = [
  { value: 7, label: '۷ روز' },
  { value: 30, label: '۳۰ روز' },
  { value: 90, label: '۹۰ روز' },
];

export const RATING_OPTIONS = [
  { value: -1, label: 'منفی' },
  { value: 0, label: 'خنثی' },
  { value: 1, label: 'مثبت' },
];

export const AREA_OPTIONS = [
  { value: 'summary', label: 'خلاصه‌سازی' },
  { value: 'ocr', label: 'استخراج متن از تصویر' },
  { value: 'stt', label: 'تبدیل گفتار به متن' },
  { value: 'tts', label: 'تبدیل متن به گفتار' },
];

// Bench run status (run.json "status"); a run without one shows no chip.
export const RUN_STATUS_OPTIONS = [
  { value: 'draft', label: 'پیش‌نویس', color: 'warning' },
  { value: 'verified', label: 'تأییدشده', color: 'success' },
];

export const TASK_WINDOWS = ['24h', '7d', '30d'];

export function labelOf(options, value) {
  if (value === null || value === undefined || value === '') return '—';
  return options.find((option) => option.value === value)?.label ?? String(value);
}

export function statusOption(status) {
  return STATUS_OPTIONS.find((option) => option.value === status);
}

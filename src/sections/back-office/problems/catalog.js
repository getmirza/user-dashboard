// ----------------------------------------------------------------------
// What each error report means for the person, in plain words. Names come from
// the apps (mirza-flow, Report.problem) and from task errors (ai-toolkit).
// A name that is not here is still listed, with its raw text.

/** How badly the person was hit. The order is the order of importance. */
export const IMPACTS = [
  { value: 'lost', label: 'به نتیجه نرسید', color: 'error' },
  { value: 'partial', label: 'نتیجه‌ی ناقص', color: 'warning' },
  { value: 'slow', label: 'معطل شد', color: 'info' },
  { value: 'quiet', label: 'شاید متوجه نشد', color: 'default' },
  { value: 'unknown', label: 'اثر نامشخص', color: 'default' },
];

export const AREAS = [
  { value: 'dictation', label: 'دیکته' },
  { value: 'keyboard', label: 'خود کیبورد' },
  { value: 'offline', label: 'حالت آفلاین' },
  { value: 'files', label: 'فایل و متن' },
  { value: 'account', label: 'حساب و اعتبار' },
  { value: 'update', label: 'به‌روزرسانی' },
  { value: 'server', label: 'سرور' },
];

export const APPS = {
  keyboard: 'کیبورد',
  qalam: 'قلم',
  telegram: 'بات تلگرام',
  bale: 'بات بله',
  web: 'وب',
  app: 'اپ',
  extension: 'افزونه',
  api: 'API',
  'ai-toolkit': 'سرور هوش مصنوعی',
  'mirza-bot': 'بات میرزا',
  shop: 'فروشگاه',
  saas: 'سرور اشتراک',
  usso: 'سرور ورود',
  accounting: 'سرور مالی',
  media: 'سرور فایل',
  notification: 'سرور اعلان',
};

const p = (area, impact, title, felt) => ({ area, impact, title, felt });

const APP_PROBLEMS = {
  'dictation_failed.no_speech': p(
    'dictation',
    'lost',
    'میرزا گفت «صدایی شنیده نشد»',
    'دکمه‌ی دیکته را زد و متنی نگرفت. یا حرف نزده بود، یا میکروفون صدایش را نگرفته است.'
  ),
  'dictation_failed.no_credit': p(
    'account',
    'lost',
    'زمان دیکته‌ی آنلاین تمام شد',
    'خواست دیکته کند و پیام تمام‌شدن زمان یا اعتبار را دید.'
  ),
  'dictation_failed.connection': p(
    'dictation',
    'lost',
    'اتصال وسط دیکته قطع شد',
    'حرفش را زد ولی متن نیامد و پیام قطعی یا کندی اینترنت را دید.'
  ),
  'dictation_failed.signed_out': p(
    'account',
    'lost',
    'دیکته بدون ورود به حساب',
    'حرفش را زد و پیام «وارد نشده‌اید» را دید.'
  ),
  'dictation_failed.raw_text': p(
    'dictation',
    'partial',
    'متن خام به‌جای متن مرتب درج شد',
    'متن را گرفت، ولی بدون ویرایش و مرتب‌سازی.'
  ),
  'dictation_failed.server': p(
    'dictation',
    'lost',
    'سرور به دیکته جواب نداد',
    'حرفش را زد و پیام «سرور جواب نمی‌دهد» را دید.'
  ),
  dictation_failed: p(
    'dictation',
    'lost',
    'دیکته انجام نشد',
    'حرفش را زد ولی به‌جای متن، پیام خطا دید.'
  ),
  dictation_recovery_failed: p(
    'dictation',
    'lost',
    'صدای مانده روی گوشی به متن تبدیل نشد',
    'دیکته‌ی قبلی روی گوشی مانده بود. برنامه دوباره فرستاد و باز نشد. برای یک صدا ممکن است بارها تکرار شود.'
  ),
  dictation_recording_lost: p(
    'dictation',
    'lost',
    'صدای ضبط‌شده برای همیشه از دست رفت',
    'صدا چند روز روی گوشی منتظر ماند، به متن تبدیل نشد و برنامه پاکش کرد.'
  ),
  dictation_server_error: p(
    'account',
    'lost',
    'سرور دیکته را نپذیرفت',
    'دیکته شروع نشد یا نیمه‌کاره ماند. علت در متن گزارش هست، بیشتر وقت‌ها کمبود سکه.'
  ),
  dictation_deadline: p(
    'dictation',
    'lost',
    'دیکته تا آخر مهلت جواب نگرفت',
    'مدت زیادی منتظر ماند و آخر پیام کندی اینترنت را دید.'
  ),
  dictation_mic: p(
    'dictation',
    'partial',
    'میکروفون وسط دیکته قطع شد',
    'تماس یا برنامه‌ی دیگری میکروفون را گرفت و فقط بخش اول حرفش متن شد.'
  ),
  dictation_connection: p(
    'dictation',
    'slow',
    'ارتباط زنده‌ی دیکته قطع شد',
    'متن هم‌زمان با حرف‌زدن نیامد. برنامه راه دیگری را امتحان کرد.'
  ),
  dictation_link_not_open: p(
    'dictation',
    'slow',
    'ارتباط زنده‌ی دیکته باز نشد',
    'تا آخر حرفش ارتباط برقرار نشد. کل صدا یک‌جا فرستاده شد و متن دیرتر آمد.'
  ),
  dictation_link_stalled: p(
    'dictation',
    'slow',
    'سرور وسط حرف‌زدن جا ماند',
    'متن زنده چند ثانیه ایستاد. اینترنت کند بود یا سرور دیر جواب داد.'
  ),
  dictation_link_slow: p(
    'dictation',
    'slow',
    'اینترنت از سرعت حرف‌زدن عقب ماند',
    'وقتی حرفش تمام شد هنوز بخشی از صدا نرفته بود، پس متن دیرتر آمد.'
  ),
  dictation_link_behind: p(
    'dictation',
    'slow',
    'سرور آخر حرف را هنوز نشنیده بود',
    'وقتی حرفش تمام شد سرور عقب بود. کل صدا دوباره فرستاده شد.'
  ),
  dictation_finish_timeout: p(
    'dictation',
    'slow',
    'پایان دیکته دیر تأیید شد',
    'حرفش تمام شد ولی چند ثانیه منتظر ماند تا برنامه صدا را از راه دیگر بفرستد.'
  ),
  dictation_slow: p(
    'dictation',
    'slow',
    'متن دیکته دیر آمد',
    'متن درست رسید، ولی بعد از انتظار طولانی.'
  ),
  dictation_phone_fallback: p(
    'dictation',
    'quiet',
    'دیکته را خود گوشی نوشت',
    'سرور در دسترس نبود و موتور آفلاین جایش را گرفت. دقت متن ممکن است کمتر باشد.'
  ),
  dictation_cleanup_short: p(
    'dictation',
    'partial',
    'ویرایش بخشی از متن را انداخت',
    'برنامه فهمید و متن خام و کامل را درج کرد.'
  ),
  dictation_hints_refused: p(
    'dictation',
    'quiet',
    'سرور واژه‌های شخصی را نپذیرفت',
    'دیکته بدون واژه‌های شخصی انجام شد. ممکن است نام‌ها غلط نوشته شده باشند.'
  ),
  keyboard_closed: p(
    'keyboard',
    'lost',
    'کیبورد ناگهان بسته شد',
    'وسط تایپ، کیبورد از صفحه رفت و دوباره باز شد.'
  ),
  keyboard_stalled: p(
    'keyboard',
    'slow',
    'کیبورد چند ثانیه یخ زد',
    'دکمه‌ها دست‌کم دو ثانیه جواب ندادند.'
  ),
  keyboard_stall_ended: p(
    'keyboard',
    'quiet',
    'کیبورد بعد از یخ‌زدن برگشت',
    'ادامه‌ی همان «کیبورد چند ثانیه یخ زد» است و مدت آن را می‌گوید.'
  ),
  keyboard_hide_failed: p(
    'keyboard',
    'slow',
    'کیبورد بسته نشد',
    'خواست کیبورد را ببندد و روی صفحه ماند.'
  ),
  key_lit: p(
    'keyboard',
    'quiet',
    'دکمه‌ای روشن ماند',
    'بعد از برداشتن انگشت، یک دکمه هنوز فشرده دیده می‌شد.'
  ),
  keyboard_history_failed: p(
    'files',
    'lost',
    'نوشته‌های قبلی باز نشد',
    'فهرست نوشته‌های قبلی‌اش را ندید.'
  ),
  offline_download_failed: p(
    'offline',
    'lost',
    'دانلود مدل آفلاین نشد',
    'خواست دیکته‌ی آفلاین را راه بیندازد و دانلود ناتمام ماند.'
  ),
  offline_fallback_download_failed: p(
    'offline',
    'quiet',
    'دانلود پشتیبان آفلاین نشد',
    'اگر اینترنتش قطع شود، دیکته‌ی آفلاین ندارد.'
  ),
  offline_engine_load_failed: p(
    'offline',
    'lost',
    'دیکته‌ی آفلاین روی گوشی باز نشد',
    'مدل را دارد ولی دیکته‌ی آفلاین برایش کار نکرد.'
  ),
  own_voice_load_failed: p(
    'offline',
    'quiet',
    'تشخیص صدای خود کاربر باز نشد',
    'برنامه نتوانست صدای خودش را از صدای اطراف جدا کند.'
  ),
  own_voice_download_failed: p(
    'offline',
    'quiet',
    'دانلود تشخیص صدا نشد',
    'امکان جداکردن صدای خودش از اطراف نصب نشد.'
  ),
  full_update_install: p(
    'update',
    'lost',
    'نسخه‌ی تازه نصب نشد',
    'به‌روزرسانی دانلود شد ولی گوشی نصبش نکرد. روی نسخه‌ی قدیمی ماند.'
  ),
  full_update_session: p(
    'update',
    'quiet',
    'فایل به‌روزرسانی رد شد',
    'فایل نسخه‌ی تازه ناقص یا نامناسب بود و نصب شروع نشد.'
  ),
  text_send_delayed: p(
    'files',
    'slow',
    'صدا برای تبدیل به متن فرستاده نشد',
    'چند بار تلاش شد و صدا هنوز به سرور نرسیده بود.'
  ),
  text_recovery_failed: p(
    'files',
    'slow',
    'متن آماده از سرور گرفته نشد',
    'متن شاید آماده بود ولی به گوشی نرسید.'
  ),
  text_on_phone_failed: p(
    'offline',
    'lost',
    'تبدیل صدا به متن روی گوشی نشد',
    'صدایش سالم ماند ولی متنی نگرفت.'
  ),
  library_text_failed: p('files', 'lost', 'متن فایل ساخته نشد', 'فایلش به متن تبدیل نشد.'),
  library_sync_delayed: p(
    'files',
    'quiet',
    'همگام‌سازی کتابخانه عقب افتاد',
    'فایل‌هایش هنوز روی دستگاه‌های دیگر دیده نمی‌شوند.'
  ),
  share_import_failed: p(
    'files',
    'lost',
    'فایل فرستاده‌شده به قلم باز نشد',
    'از برنامه‌ی دیگری فایلی به قلم فرستاد و اضافه نشد.'
  ),
  source_add_failed: p('files', 'lost', 'فایل به قلم اضافه نشد', 'فایلی را انتخاب کرد و وارد نشد.'),
  unwarp_download_failed: p(
    'files',
    'quiet',
    'ابزار صاف‌کردن اسکن دانلود نشد',
    'عکس صفحه‌ها بدون صاف‌شدن ماند.'
  ),
  sign_in_google: p('account', 'lost', 'ورود با گوگل نشد', 'دکمه‌ی گوگل را زد و وارد حساب نشد.'),
};

const TASK_PROBLEMS = {
  cleanup_timeout: p(
    'dictation',
    'partial',
    'ویرایش متن دیر شد',
    'ویرایش به‌موقع نرسید و متن خام را گرفت.'
  ),
  cleanup_dropped: p(
    'dictation',
    'partial',
    'ویرایش بخشی از متن را انداخت',
    'سرور فهمید و نتیجه‌ی ویرایش را کنار گذاشت.'
  ),
  cleanup_short: p(
    'dictation',
    'partial',
    'متن ویرایش‌شده زیادی کوتاه بود',
    'سرور نتیجه‌ی ویرایش را کنار گذاشت تا متنی گم نشود.'
  ),
  title_timeout: p(
    'files',
    'quiet',
    'عنوان خودکار ساخته نشد',
    'فایل یا متن بدون عنوان مناسب ماند.'
  ),
  interrupted_by_restart: p(
    'server',
    'lost',
    'کار با راه‌اندازی دوباره‌ی سرور قطع شد',
    'کارش نیمه‌کاره ماند و پیام خطا گرفت.'
  ),
  Realtime_session_failed: p(
    'dictation',
    'lost',
    'تبدیل زنده‌ی صدا به متن قطع شد',
    'سرویس تشخیص گفتار ارتباط را بست.'
  ),
  no_clear_speech: p(
    'files',
    'lost',
    'در فایل حرف واضحی پیدا نشد',
    'فایل صوتی فرستاد و متنی نگرفت.'
  ),
  free_fallback_failed: p(
    'files',
    'lost',
    'مسیر رایگان جواب نداد',
    'بدون اعتبار، از مسیر رایگان استفاده کرد و نتیجه‌ای نگرفت.'
  ),
  Upstream_HTTP_N: p(
    'server',
    'lost',
    'سرویس هوش مصنوعی درخواست را رد کرد',
    'نتیجه‌ای نگرفت. علت در متن گزارش هست: سهمیه، حجم یا قطعی سرویس.'
  ),
  All_connection_attempts_failed: p(
    'server',
    'lost',
    'سرور به سرویس هوش مصنوعی وصل نشد',
    'کارش انجام نشد.'
  ),
  OCR_failed_for_N_of_N_pages: p(
    'files',
    'lost',
    'متن صفحه‌ها خوانده نشد',
    'عکس یا فایل فرستاد و متنی نگرفت.'
  ),
  Jina_Reader_error: p('files', 'lost', 'صفحه‌ی وب باز نشد', 'لینکی فرستاد و متنش را نگرفت.'),
};

const TASK_FALLBACK = {
  transcribe: 'تبدیل صدا به متن انجام نشد',
  ocr: 'خواندن متن از تصویر انجام نشد',
  promptic: 'ویرایش یا خلاصه انجام نشد',
  webpage: 'خواندن صفحه‌ی وب انجام نشد',
  youtube: 'گرفتن متن یوتیوب انجام نشد',
};

/** Plain description of one problem of the list. `known` is false for a raw name. */
export function describe(problem) {
  const { source, kind, title, task_type: taskType } = problem;
  if (source === 'server') {
    return {
      ...p('server', 'unknown', title, 'روی سرور ثبت شده و معلوم نیست به کدام کاربر خورده است.'),
      known: false,
    };
  }
  if (source === 'task') {
    const found = TASK_PROBLEMS[kind.replace(/^task\./, '')];
    if (found) return { ...found, known: true };
    return {
      ...p(
        'files',
        'lost',
        TASK_FALLBACK[taskType] ?? title,
        'کارش با خطا تمام شد. علت در متن گزارش هست.'
      ),
      known: Boolean(TASK_FALLBACK[taskType]),
    };
  }
  if (kind === 'crash') {
    return {
      ...p(
        'keyboard',
        'lost',
        'برنامه از کار افتاد',
        'کیبورد یا اپ وسط کار بسته شد. متن فنی گزارش پایین آمده است.'
      ),
      known: true,
    };
  }
  const found = APP_PROBLEMS[kind];
  if (found) return { ...found, known: true };
  return {
    ...p(
      'keyboard',
      'unknown',
      title,
      'این خطا هنوز نام ساده ندارد. متن خام گزارش پایین آمده است.'
    ),
    known: false,
  };
}

// ----------------------------------------------------------------------
// Steps before an error. Only what the person did or saw; the rest is technical.

const STEPS = {
  app_open: 'برنامه باز شد',
  first_dictation: 'اولین دیکته',
  dictation_start: 'دیکته را شروع کرد',
  dictation_recovered: 'صدای مانده به متن تبدیل شد',
  sign_in_start: 'ورود به حساب را شروع کرد',
  sign_in_step: 'یک مرحله‌ی ورود',
  sign_in: 'وارد حساب شد',
  sign_out: 'از حساب خارج شد',
  auth_renewal_failed: 'تمدید ورود به حساب نشد',
  onboarding_step: 'یک مرحله از راه‌اندازی',
  onboarding_mode_chosen: 'آنلاین یا آفلاین را انتخاب کرد',
  onboarding_keyboard_list_opened: 'فهرست کیبوردهای گوشی را باز کرد',
  onboarding_keyboard_picker_opened: 'انتخاب کیبورد را باز کرد',
  onboarding_done: 'راه‌اندازی تمام شد',
  onboarding_try_done: 'دیکته‌ی آزمایشی را انجام داد',
  onboarding_try_skipped: 'دیکته‌ی آزمایشی را رد کرد',
  onboarding_leave: 'از راه‌اندازی بیرون رفت',
  first_run_dead_end: 'در راه‌اندازی به بن‌بست خورد',
  processing_mode_changed: 'آنلاین و آفلاین را عوض کرد',
  offline_model_picked: 'مدل آفلاین را انتخاب کرد',
  offline_model_changed: 'مدل آفلاین را عوض کرد',
  offline_download_start: 'دانلود مدل آفلاین شروع شد',
  offline_download_done: 'دانلود مدل آفلاین تمام شد',
  offline_fallback_shown: 'پیشنهاد حالت آفلاین را دید',
  offline_fallback_cancelled: 'پیشنهاد حالت آفلاین را لغو کرد',
  offline_fallback_dismissed: 'پیشنهاد حالت آفلاین را بست',
  keyboard_no_credit_offline: 'اعتبار نداشت و به آفلاین رفت',
  keyboard_clipboard: 'از حافظه‌ی کپی استفاده کرد',
  voice_lang: 'زبان دیکته مشخص شد',
  autocorrect_applied: 'کیبورد کلمه‌ای را خودش اصلاح کرد',
  autocorrect_undone: 'اصلاح خودکار را برگرداند',
  full_pack_switched: 'بسته‌ی تازه‌ی واژه‌ها فعال شد',
  keyboard_pin_sync_failed: 'همگام‌سازی سنجاق‌ها نشد',
  settings_section: 'یک بخش تنظیمات را باز کرد',
  full_update_found: 'نسخه‌ی تازه پیدا شد',
  full_update_downloaded: 'نسخه‌ی تازه دانلود شد',
  full_update_install_started: 'نصب نسخه‌ی تازه شروع شد',
  full_update_installed: 'نسخه‌ی تازه نصب شد',
  full_update_failed: 'به‌روزرسانی نشد',
  library_sync_started: 'همگام‌سازی شروع شد',
  library_sync_done: 'همگام‌سازی تمام شد',
  library_sync_failed: 'همگام‌سازی نشد',
  text_retry: 'دوباره برای متن تلاش شد',
  file_open: 'یک فایل را باز کرد',
  bubble_toggle: 'دکمه‌ی شناور را روشن یا خاموش کرد',
};

const SCREENS = {
  keyboard_app_home: 'صفحه‌ی اصلی',
  keyboard_app_settings: 'تنظیمات',
  keyboard_app_history: 'نوشته‌های قبلی',
  keyboard_subscriptions: 'خرید اشتراک',
  files: 'فایل‌ها',
  onboarding_welcome: 'راه‌اندازی: خوش‌آمد',
  onboarding_mode: 'راه‌اندازی: آنلاین یا آفلاین',
  onboarding_download: 'راه‌اندازی: دانلود',
  onboarding_keyboard: 'راه‌اندازی: فعال‌کردن کیبورد',
  onboarding_sign_in: 'راه‌اندازی: ورود',
  onboarding_try: 'راه‌اندازی: دیکته‌ی آزمایشی',
  onboarding_ready: 'راه‌اندازی: آماده شد',
  onboarding_bubble: 'راه‌اندازی: دکمه‌ی شناور',
  onboarding_models: 'راه‌اندازی: مدل‌ها',
  onboarding_from: 'راه‌اندازی: از کجا آمدی',
  onboarding_closing: 'راه‌اندازی: پایان',
};

/** One step as `{ text, detail }`, or null when it is only technical. */
export function describeStep({ category, text }) {
  const [name, ...rest] = String(text).split(' ');
  const detail = rest.join(' ') || null;
  if (category === 'action') return STEPS[name] ? { text: STEPS[name], detail } : null;
  if (category === 'screen') return { text: `صفحه‌ی «${SCREENS[name] ?? name}» را دید`, detail };
  if (category === 'app.lifecycle') {
    if (name === 'foreground') return { text: 'به برنامه برگشت', detail };
    if (name === 'background') return { text: 'از برنامه بیرون رفت', detail };
  }
  if (category === 'network.event') {
    if (name === 'NETWORK_LOST') return { text: 'اینترنت قطع شد', detail };
    if (name === 'NETWORK_AVAILABLE') return { text: 'اینترنت وصل شد', detail };
    if (name === 'NETWORK_CAPABILITIES_CHANGED' && detail) {
      const kind = detail.startsWith('wifi') ? 'وای‌فای' : 'اینترنت همراه';
      return {
        text: `اینترنت: ${kind}${detail.includes('vpn=True') ? '، با فیلترشکن' : ''}`,
        detail: null,
      };
    }
  }
  return null;
}

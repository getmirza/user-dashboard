// ----------------------------------------------------------------------
// Locale / direction detection from browser, Accept-Language, or region cues
// Supported app locales: fa (RTL), en (LTR)
// Iran (fa-IR / Asia/Tehran) → Persian by default
// ----------------------------------------------------------------------

export const APP_LOCALES = {
  fa: { lang: 'fa', direction: 'rtl' },
  en: { lang: 'en', direction: 'ltr' },
};

/** Prefer English when nothing points at Iran / Persian. */
export const FALLBACK_LOCALE = APP_LOCALES.en;

const RTL_LANG_PREFIXES = ['fa', 'ar', 'he', 'ur', 'ps', 'ku', 'yi'];
const IRAN_TIMEZONES = new Set(['asia/tehran', 'iran', 'asia/tehranstandardtime']);

/**
 * True when the environment looks like Iran (language, region, or timezone).
 */
export function looksLikeIran({ acceptLanguage, languages, timeZone } = {}) {
  const tags = [
    ...(Array.isArray(languages) ? languages : []),
    typeof acceptLanguage === 'string'
      ? acceptLanguage.split(',').map((part) => part.split(';')[0].trim())
      : [],
  ]
    .flat()
    .filter(Boolean)
    .map((tag) => String(tag).trim().toLowerCase().replace('_', '-'));

  for (const tag of tags) {
    if (tag === 'fa' || tag.startsWith('fa-') || tag.includes('-ir')) {
      return true;
    }
  }

  const tz = String(timeZone || '')
    .trim()
    .toLowerCase();
  if (tz && IRAN_TIMEZONES.has(tz)) {
    return true;
  }

  return false;
}

function currentTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

// Search-engine and link-preview robots. The public pages are written in
// Persian, so robots get the Persian, right-to-left page whatever their own
// language or time zone says (Googlebot reports en-US and a US time zone).
const CRAWLER_UA =
  /bot\b|bot\/|crawl|spider|slurp|google-inspectiontool|bingpreview|yandex|duckduck|baidu|facebookexternalhit|embedly|lighthouse/i;

export function isCrawler(userAgent) {
  return typeof userAgent === 'string' && CRAWLER_UA.test(userAgent);
}

/**
 * Map a BCP-47 tag (e.g. fa-IR, en-US) to app locale.
 */
export function localeFromTag(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const normalized = tag.trim().toLowerCase().replace('_', '-');
  if (!normalized) return null;

  const primary = normalized.split('-')[0];

  if (primary === 'fa' || normalized.startsWith('fa-') || normalized.includes('-ir')) {
    return APP_LOCALES.fa;
  }
  if (primary === 'en' || normalized.startsWith('en-')) {
    return APP_LOCALES.en;
  }
  // Other RTL system languages → Persian UI (RTL) for now
  if (RTL_LANG_PREFIXES.includes(primary)) {
    return APP_LOCALES.fa;
  }
  return null;
}

/**
 * Parse Accept-Language header (e.g. "fa-IR,fa;q=0.9,en-US;q=0.8").
 * Iran signals (fa / *-IR) win even if English is listed first with higher q
 * only when no explicit language preference cookie exists yet — callers
 * still prefer an explicit stored choice.
 */
export function detectFromAcceptLanguage(header, userAgent) {
  // Robots, and clients that send no language at all, get the Persian page.
  if (!header || isCrawler(userAgent)) {
    return APP_LOCALES.fa;
  }

  if (
    looksLikeIran({
      acceptLanguage: header,
      timeZone: typeof Intl !== 'undefined' ? currentTimeZone() : '',
    })
  ) {
    return APP_LOCALES.fa;
  }

  if (!header) return FALLBACK_LOCALE;

  const parts = header
    .split(',')
    .map((raw) => {
      const [tag, ...params] = raw.trim().split(';');
      const qParam = params.find((p) => p.trim().startsWith('q='));
      const q = qParam ? Number.parseFloat(qParam.split('=')[1]) : 1;
      return { tag: tag?.trim(), q: Number.isFinite(q) ? q : 0 };
    })
    .filter((p) => p.tag)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of parts) {
    const match = localeFromTag(tag);
    if (match) return match;
  }

  return FALLBACK_LOCALE;
}

/**
 * Browser navigator languages (client-only) + timezone for Iran.
 */
export function detectFromNavigator(nav = typeof navigator !== 'undefined' ? navigator : null) {
  const languages = nav
    ? [
        ...(Array.isArray(nav.languages) ? nav.languages : []),
        nav.language,
        nav.userLanguage,
      ].filter(Boolean)
    : [];

  if (looksLikeIran({ languages, timeZone: currentTimeZone() })) {
    return APP_LOCALES.fa;
  }

  if (!nav) return FALLBACK_LOCALE;

  if (isCrawler(nav.userAgent)) return APP_LOCALES.fa;

  for (const tag of languages) {
    const match = localeFromTag(tag);
    if (match) return match;
  }

  return FALLBACK_LOCALE;
}

export function applyLocaleToDocument({ lang, direction }) {
  if (typeof document === 'undefined') return;
  document.documentElement.dir = direction;
  document.documentElement.lang = lang;
}

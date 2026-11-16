import { cookies, headers } from 'next/headers';

import { detectFromAcceptLanguage } from 'src/locales/locale-detect';

import { defaultSettings, SETTINGS_STORAGE_KEY } from './settings-config';

// ----------------------------------------------------------------------

export async function detectSettings(storageKey = SETTINGS_STORAGE_KEY) {
  const cookieStore = await cookies();
  const settingsStore = cookieStore.get(storageKey);

  if (settingsStore?.value) {
    try {
      return JSON.parse(settingsStore.value);
    } catch {
      // fall through to Accept-Language defaults
    }
  }

  const headerStore = await headers();
  const { lang, direction } = detectFromAcceptLanguage(
    headerStore.get('accept-language'),
    headerStore.get('user-agent')
  );

  return {
    ...defaultSettings,
    lang,
    direction,
  };
}

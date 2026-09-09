'use client';

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------
// Keep i18next in sync with settings.lang (fa | en)
// ----------------------------------------------------------------------

export function LocaleSync() {
  const { i18n } = useTranslation();
  const settings = useSettingsContext();
  const lang = settings.state?.lang || 'en';

  useEffect(() => {
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, [i18n, lang]);

  return null;
}

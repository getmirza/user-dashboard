import { CONFIG } from 'src/global-config';
import { themeConfig } from 'src/theme/theme-config';

// ----------------------------------------------------------------------

export const SETTINGS_STORAGE_KEY = 'app-settings';

export const defaultSettings = {
  mode: themeConfig.defaultMode,
  // Neutral SSR/static defaults — real first paint uses Accept-Language / navigator
  direction: 'ltr',
  lang: 'en',
  contrast: 'default',
  navLayout: 'vertical',
  primaryColor: 'default',
  navColor: 'integrate',
  compactLayout: true,
  fontSize: 16,
  fontFamily: themeConfig.fontFamily.primary,
  // bump → reset stale cookies (e.g. fa+LTR mismatch)
  version: `${CONFIG.appVersion}-locale-paired`,
};

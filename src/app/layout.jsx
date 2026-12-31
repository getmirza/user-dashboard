import 'src/global.css';

import { preload } from 'react-dom';
import estedadLatinFont from '@fontsource-variable/estedad/files/estedad-latin-wght-normal.woff2';
import estedadArabicFont from '@fontsource-variable/estedad/files/estedad-arabic-wght-normal.woff2';

import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';

import { CONFIG } from 'src/global-config';
import ScreenSize from 'src/layouts/screen-size';
import { LocaleSync } from 'src/locales/locale-sync';
import { I18nProvider, LocalizationProvider } from 'src/locales';
import { themeConfig, ThemeProvider, primary as primaryColor } from 'src/theme';

import { Snackbar } from 'src/components/snackbar';
import { ProgressBar } from 'src/components/progress-bar';
import { NabzAnalytics } from 'src/components/nabz-analytics';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { detectSettings } from 'src/components/settings/server';
import { ErrorMiddleware } from 'src/components/error/error-middleware';
import { SettingsDrawer, defaultSettings, SettingsProvider } from 'src/components/settings';

import { AuthProvider } from 'src/auth/context/sso';

import Providers from './providers';

// ----------------------------------------------------------------------

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: primaryColor.main,
};

export const metadata = {
  metadataBase: new URL('https://getmirza.ir'),
  title: 'میرزا',
  description: 'میرزا صوت، ویدئو و فایل را به متن، جزوه و صورت‌جلسهٔ ساختاریافته تبدیل می‌کند.',
  // Shared preview for every page that does not set its own (Telegram, X, LinkedIn).
  openGraph: {
    siteName: 'میرزا',
    locale: 'fa_IR',
    type: 'website',
    images: [{ url: '/brand/mirza-mark-512.png', width: 512, height: 512, alt: 'نشان میرزا' }],
  },
  twitter: { card: 'summary', images: ['/brand/mirza-mark-512.png'] },
  icons: [
    { rel: 'icon', url: '/favicon.ico', sizes: 'any' },
    { rel: 'icon', url: '/brand/mirza-mark.svg', type: 'image/svg+xml' },
    { rel: 'icon', url: '/brand/mirza-mark-512.png', type: 'image/png', sizes: '512x512' },
    { rel: 'apple-touch-icon', url: '/brand/mirza-mark-512.png', sizes: '512x512' },
  ],
};

// ----------------------------------------------------------------------

async function getAppConfig() {
  if (CONFIG.isStaticExport) {
    return {
      cookieSettings: undefined,
      dir: defaultSettings.direction,
    };
  } else {
    const [settings] = await Promise.all([detectSettings()]);

    return {
      cookieSettings: settings,
      dir: settings.direction,
    };
  }
}

export default async function RootLayout({ children }) {
  const appConfig = await getAppConfig();

  // Start the Estedad files with the page, not after the font stylesheet loads.
  // The Arabic-script file is only needed on right-to-left (Persian) pages.
  const fontOptions = { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' };
  if (appConfig.dir === 'rtl') preload(estedadArabicFont, fontOptions);
  preload(estedadLatinFont, fontOptions);

  return (
    <html
      lang={appConfig.cookieSettings?.lang || (appConfig.dir === 'rtl' ? 'fa' : 'en')}
      dir={appConfig.dir}
      suppressHydrationWarning
    >
      <head>
        <script src="https://rybbit.uln.me/api/script.js?siteId=80a29ee327e2" defer />
      </head>
      <body data-nabz-no-identify>
        <NabzAnalytics />
        <InitColorSchemeScript
          modeStorageKey={themeConfig.modeStorageKey}
          attribute={themeConfig.cssVariables.colorSchemeSelector}
          defaultMode={themeConfig.defaultMode}
        />

        <I18nProvider lang={appConfig.cookieSettings?.lang}>
          <Providers>
            <AuthProvider>
              <ErrorMiddleware>
                <LocalizationProvider>
                  <SettingsProvider
                    cookieSettings={appConfig.cookieSettings}
                    defaultSettings={defaultSettings}
                  >
                    <AppRouterCacheProvider options={{ key: 'css' }}>
                      <ThemeProvider
                        modeStorageKey={themeConfig.modeStorageKey}
                        defaultMode={themeConfig.defaultMode}
                      >
                        <MotionLazy>
                          <ScreenSize>
                            <LocaleSync />
                            <ProgressBar />
                            <Snackbar />
                            <SettingsDrawer defaultSettings={defaultSettings} />
                            {children}
                          </ScreenSize>
                        </MotionLazy>
                      </ThemeProvider>
                    </AppRouterCacheProvider>
                  </SettingsProvider>
                </LocalizationProvider>
              </ErrorMiddleware>
            </AuthProvider>
          </Providers>
        </I18nProvider>
      </body>
    </html>
  );
}

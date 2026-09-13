import { paths } from 'src/routes/paths';

import packageJson from '../package.json';

// ----------------------------------------------------------------------

export const UI_CONFIG = {
  workspaces: true,
  helpLink: false,
  localization: true,
  notification: true,
  searchbar: false,
  contacts: false,
  settings: true,
  account: true,
  mobileOnly: false,
};

export const CONFIG = {
  appName: 'Mirza',
  appVersion: packageJson.version,
  serverUrl: process.env.NEXT_PUBLIC_SERVER_URL ?? '',
  toolkitUrl: process.env.NEXT_PUBLIC_TOOLKIT_URL ?? 'https://toolkit.uln.me/api/ai/v1',
  mediaUrl: process.env.NEXT_PUBLIC_MEDIA_URL ?? 'https://media.uln.me/api/media/v1',
  ussoApiBase: process.env.NEXT_PUBLIC_USSO_API_BASE ?? 'https://sso.getmirza.ir/api/sso/v1',
  saasApiBase: process.env.NEXT_PUBLIC_SAAS_API_BASE ?? 'https://saas.uln.me/api/saas/v1',
  shopApiBase: process.env.NEXT_PUBLIC_SHOP_API_BASE ?? 'https://shop.uln.me/api/shop/v1',
  walletsApiBase:
    process.env.NEXT_PUBLIC_WALLETS_API_BASE ?? 'https://wallets.uln.me/api/accounting/v1',
  notificationApiBase:
    process.env.NEXT_PUBLIC_NOTIFICATION_API_BASE ??
    'https://notification.uln.me/api/notification/v1',
  ipgBase: process.env.NEXT_PUBLIC_IPG_API_BASE ?? 'https://ipg.uln.me/api/ipg/v1',
  cryptoApiBase: process.env.NEXT_PUBLIC_CRYPTO_API_BASE ?? 'https://crypto.uln.me/api/crypto/v1',
  viewerUrl: process.env.NEXT_PUBLIC_VIEWER_URL ?? 'https://view.uln.me',
  telegramBotUrl:
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_URL ?? 'https://t.me/mirzabenevisbot',
  baleBotUrl: process.env.NEXT_PUBLIC_BALE_BOT_URL ?? 'https://ble.ir/mirzabenevis_bot',
  shortenerUrl: process.env.NEXT_PUBLIC_SHORTENER_URL ?? 'https://uln.me',
  assetsDir: process.env.NEXT_PUBLIC_ASSETS_DIR ?? '',
  isStaticExport: JSON.parse(process.env.BUILD_STATIC_EXPORT ?? 'false'),
  /**
   * Auth — USSO HttpOnly cookies. Identity from GET /auth/me.
   * skip=true bypasses dashboard AuthGuard (dev only).
   */
  auth: {
    method: 'sso',
    skip: process.env.NEXT_PUBLIC_AUTH_SKIP === 'true',
    redirectPath: paths.dashboard.root,
    signInPath: paths.auth.signIn,
    // This app is the login UI. USSO is the auth backend, not another frontend.
    ssoLoginUrl: paths.auth.signIn,
  },
};

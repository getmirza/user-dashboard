import { paths } from 'src/routes/paths';

import { BALE_BOT_URL, TELEGRAM_BOT_URL } from 'src/bot-links';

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
  toolkitUrl: process.env.NEXT_PUBLIC_TOOLKIT_URL ?? 'https://getmirza.ir/api/ai/v1',
  // Mirza's agent; empty = not offered in this build.
  agentUrl: process.env.NEXT_PUBLIC_AGENT_URL ?? '',
  mediaUrl: process.env.NEXT_PUBLIC_MEDIA_URL ?? 'https://getmirza.ir/api/media/v1',
  ussoApiBase: process.env.NEXT_PUBLIC_USSO_API_BASE ?? 'https://sso.getmirza.ir/api/sso/v1',
  // Short OpenAI-compatible base URL (Traefik rewrites /v1 to the AI service).
  openaiApiBase: process.env.NEXT_PUBLIC_OPENAI_API_BASE ?? 'https://getmirza.ir/v1',
  saasApiBase: process.env.NEXT_PUBLIC_SAAS_API_BASE ?? 'https://getmirza.ir/api/saas/v1',
  shopApiBase: process.env.NEXT_PUBLIC_SHOP_API_BASE ?? 'https://getmirza.ir/api/shop/v1',
  shopCatalogTenant:
    process.env.NEXT_PUBLIC_SHOP_CATALOG_TENANT ?? '0197f464-46c8-72a1-8b23-0819b8622a0c',
  walletsApiBase:
    process.env.NEXT_PUBLIC_WALLETS_API_BASE ?? 'https://getmirza.ir/api/accounting/v1',
  notificationApiBase:
    process.env.NEXT_PUBLIC_NOTIFICATION_API_BASE ?? 'https://getmirza.ir/api/notification/v1',
  ipgBase: process.env.NEXT_PUBLIC_IPG_API_BASE ?? 'https://getmirza.ir/api/crypto/v1',
  cryptoApiBase: process.env.NEXT_PUBLIC_CRYPTO_API_BASE ?? 'https://getmirza.ir/api/crypto/v1',
  viewerUrl: process.env.NEXT_PUBLIC_VIEWER_URL ?? 'https://getmirza.ir/view',
  // Empty build args fall back to the official bots (|| not ??).
  telegramBotUrl: process.env.NEXT_PUBLIC_TELEGRAM_BOT_URL || TELEGRAM_BOT_URL,
  baleBotUrl: process.env.NEXT_PUBLIC_BALE_BOT_URL || BALE_BOT_URL,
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

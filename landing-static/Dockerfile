# Static home page (Persian and English). Built from the same source as the dashboard:
# the Next.js server renders the landing once at build time, generate.mjs turns that
# HTML into static files, and nginx serves them. No app bundle reaches the browser.
# Image: oven/bun:canary-alpine == Bun 1.4.x (same as the dashboard Dockerfile).

FROM oven/bun:canary-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:canary-alpine AS builder
WORKDIR /app

# Chromium renders the page once so generate.mjs can save its final HTML (builder stage only).
RUN apk add --no-cache chromium
ENV LANDING_CHROME=/usr/bin/chromium-browser

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_TOOLKIT_URL=https://getmirza.ir/api/ai/v1
ARG NEXT_PUBLIC_MEDIA_URL=https://getmirza.ir/api/media/v1
ARG NEXT_PUBLIC_VIEWER_URL=https://getmirza.ir/view
ARG NEXT_PUBLIC_SHORTENER_URL=https://uln.me
ARG NEXT_PUBLIC_SSO_LOGIN_URL=https://sso.getmirza.ir/login
ARG NEXT_PUBLIC_USSO_API_BASE=https://sso.getmirza.ir/api/sso/v1
ARG NEXT_PUBLIC_SAAS_API_BASE=https://getmirza.ir/api/saas/v1
ARG NEXT_PUBLIC_SHOP_API_BASE=https://getmirza.ir/api/shop/v1
ARG NEXT_PUBLIC_SHOP_CATALOG_TENANT=0197f464-46c8-72a1-8b23-0819b8622a0c
ARG NEXT_PUBLIC_WALLETS_API_BASE=https://getmirza.ir/api/accounting/v1
ARG NEXT_PUBLIC_NOTIFICATION_API_BASE=https://getmirza.ir/api/notification/v1
ARG NEXT_PUBLIC_CRYPTO_API_BASE=https://getmirza.ir/api/crypto/v1
ARG NEXT_PUBLIC_TELEGRAM_BOT_URL=
ARG NEXT_PUBLIC_BALE_BOT_URL=
ARG NEXT_PUBLIC_ASSETS_DIR=
ARG NEXT_PUBLIC_AUTH_SKIP=false

ENV NEXT_PUBLIC_TOOLKIT_URL=$NEXT_PUBLIC_TOOLKIT_URL \
    NEXT_PUBLIC_MEDIA_URL=$NEXT_PUBLIC_MEDIA_URL \
    NEXT_PUBLIC_VIEWER_URL=$NEXT_PUBLIC_VIEWER_URL \
    NEXT_PUBLIC_SHORTENER_URL=$NEXT_PUBLIC_SHORTENER_URL \
    NEXT_PUBLIC_SSO_LOGIN_URL=$NEXT_PUBLIC_SSO_LOGIN_URL \
    NEXT_PUBLIC_USSO_API_BASE=$NEXT_PUBLIC_USSO_API_BASE \
    NEXT_PUBLIC_SAAS_API_BASE=$NEXT_PUBLIC_SAAS_API_BASE \
    NEXT_PUBLIC_SHOP_API_BASE=$NEXT_PUBLIC_SHOP_API_BASE \
    NEXT_PUBLIC_SHOP_CATALOG_TENANT=$NEXT_PUBLIC_SHOP_CATALOG_TENANT \
    NEXT_PUBLIC_WALLETS_API_BASE=$NEXT_PUBLIC_WALLETS_API_BASE \
    NEXT_PUBLIC_NOTIFICATION_API_BASE=$NEXT_PUBLIC_NOTIFICATION_API_BASE \
    NEXT_PUBLIC_CRYPTO_API_BASE=$NEXT_PUBLIC_CRYPTO_API_BASE \
    NEXT_PUBLIC_TELEGRAM_BOT_URL=$NEXT_PUBLIC_TELEGRAM_BOT_URL \
    NEXT_PUBLIC_BALE_BOT_URL=$NEXT_PUBLIC_BALE_BOT_URL \
    NEXT_PUBLIC_ASSETS_DIR=$NEXT_PUBLIC_ASSETS_DIR \
    NEXT_PUBLIC_AUTH_SKIP=$NEXT_PUBLIC_AUTH_SKIP \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=production

RUN bun run build \
 && bun landing-static/generate.mjs --app-dir /app --out /landing-out

FROM nginx:stable-alpine AS runner
COPY --from=builder /landing-out /usr/share/nginx/html
COPY landing-static/nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1

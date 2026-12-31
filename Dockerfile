# syntax=docker/dockerfile:1

# -----------------------------------------------------------------------------
# ULN Portal (Next.js) — Bun 1.4 build + runtime (standalone)
# Image: oven/bun:canary-alpine == Bun 1.4.x (no 1.4-alpine tag on Hub yet)
# -----------------------------------------------------------------------------

FROM oven/bun:canary-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:canary-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* are inlined at build time
ARG NEXT_PUBLIC_TOOLKIT_URL=https://getmirza.ir/api/ai/v1
ARG NEXT_PUBLIC_MEDIA_URL=https://getmirza.ir/api/media/v1
ARG NEXT_PUBLIC_VIEWER_URL=https://getmirza.ir/view
ARG NEXT_PUBLIC_AGENT_URL=/api/bot/v1/agent/app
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
    NEXT_PUBLIC_AGENT_URL=$NEXT_PUBLIC_AGENT_URL \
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

RUN bun run build

FROM oven/bun:canary-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["bun", "server.js"]

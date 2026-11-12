# Mirza Portal (`user-dashboard`)

Minimal-based panel for `panel.uln.me`. Phase 1: **AI module** → `toolkit.uln.me`.

## Stack

- Next.js + MUI (Minimal design system)
- Bun (package manager / scripts)

## Setup

```sh
bun install
bun run dev
```

App: http://localhost:3033

## Back-office (phase 2)

Admin-only pages on top of the ai-toolkit back-office API (`/backoffice`, getmirza/ai-toolkit#107). The server decides who may read or write; these pages show a Persian message on 401/403.

| Path                                     | Page                                                          |
| ---------------------------------------- | ------------------------------------------------------------- |
| `/back-office`                           | Summary counts                                                |
| `/back-office/users`                     | Users: coins, finance, tasks; filters and sort                |
| `/back-office/users/[id]`                | User detail; contact reveal (logged, only after confirm)      |
| `/back-office/tasks`                     | Tasks across types; filters and paging                        |
| `/back-office/tasks/[type]/[uid]`        | Task detail, trace, cost, admin notes                         |
| `/back-office/benchmarks`                | Bench runs per area (needs `BACKOFFICE_BENCH_DIR` on the API) |
| `/back-office/benchmarks/[area]/[runId]` | Scores and report                                             |

## Env

Copy `.env.example` → `.env`. Important:

- `NEXT_PUBLIC_TOOLKIT_URL=https://toolkit.uln.me/api/ai/v1`
- `NEXT_PUBLIC_VIEWER_URL=https://view.uln.me`
- `NEXT_PUBLIC_SHORTENER_URL=https://uln.me`
- `NEXT_PUBLIC_AUTH_SKIP=false` — cookie session via USSO (`GET /auth/me`)

Auth is cookie-only. User identity comes from `GET /auth/me`; refresh is `GET /auth/refresh`. Nothing is stored in `localStorage`.

## Routes (phase 1)

| Path                   | Module                       |
| ---------------------- | ---------------------------- |
| `/dashboard`           | Home                         |
| `/dashboard/ai/chat`   | Chat                         |
| `/dashboard/ai/ocr`    | OCR                          |
| `/dashboard/ai/voice`  | Transcribe                   |
| `/dashboard/account/*` | Profile / Billing / Settings |
| `/dashboard/files`     | Stub (phase 2)               |

## Docker

Production (Traefik — same labels as ai-toolkit):

```sh
cd front
cp .env.example .env   # if needed
docker compose up -d --build
```

- https://panel.uln.me → panel
- https://view.uln.me → md-viewer

(`app.uln.me` is taken by api-gateway.)

Local without Traefik:

```sh
cd front
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

- Portal: http://localhost:3033
- Viewer: http://localhost:3080

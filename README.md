# MOCCO — Online Cinema (Production-Ready Monorepo)

MOCCO is a Netflix-style online cinema SaaS built as a fully working, production-grade
full-stack application. It includes:

- A modern Next.js 14 (App Router) frontend with Tailwind CSS, Framer Motion and Zustand
- A NestJS REST API with JWT + refresh-token auth, RBAC, rate-limiting, helmet, CSRF-friendly cookies
- A PostgreSQL database driven by Prisma ORM
- A working **HLS** video player with quality / audio / subtitles / speed / skip-intro / next-episode
- Subscription billing with **Stripe** (Checkout + Webhooks + Customer Portal)
- An **Admin Dashboard** for catalog and user management
- A built-in **recommendation engine** based on watch history, favorites, watchlist and reviews
- Email + SMS verification, password reset, OAuth (Google) hooks
- i18n (en / ru), SEO (sitemap.xml, robots.txt), legal pages, error pages, loading skeletons
- Docker Compose for one-command local boot

> Repo layout

```
mocco/
├─ apps/
│  ├─ api/        # NestJS backend
│  └─ web/        # Next.js frontend
├─ packages/
│  └─ db/         # Prisma schema + seed
├─ docker-compose.yml
├─ .env.example
└─ pnpm-workspace.yaml
```

---

## Prerequisites

- **Node.js 20+**
- **pnpm 9+** (`corepack enable && corepack prepare pnpm@9.15.1 --activate`)
- **Docker** + **Docker Compose** (only required for local Postgres / one-command boot)

---

## Quick start (local development)

```bash
# 1. Clone and install
pnpm install

# 2. Copy env and adjust if needed
cp .env.example .env

# 3. Start PostgreSQL via Docker
docker compose up -d postgres

# 4. Generate Prisma client + run migrations + seed demo data
pnpm --filter @mocco/db prisma:generate
pnpm --filter @mocco/db prisma:push
pnpm --filter @mocco/db prisma:seed

# 5. Run API and Web in parallel (in two terminals)
pnpm --filter @mocco/api dev
pnpm --filter @mocco/web dev
```

- Frontend: http://localhost:3000
- API:      http://localhost:4000/api
- API docs: http://localhost:4000/api/docs (Swagger UI)

### Test accounts (created by the seed script)

| Role  | Email              | Password    |
|-------|--------------------|-------------|
| Admin | `admin@mocco.app`  | `admin123`  |
| User  | `user@mocco.app`   | `user1234`  |

The seed also inserts demo movies, series, episodes, genres and an HLS demo stream
(`https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`) so the player works out of the box.

---

## Run with Docker (full stack)

```bash
cp .env.example .env
docker compose up --build
```

This boots `postgres`, `api` and `web` together. After the API container is healthy run
the migrations + seed once:

```bash
docker compose exec api sh -c "cd /app && pnpm --filter @mocco/db prisma:deploy && pnpm --filter @mocco/db prisma:seed"
```

---

## Scripts

```bash
# Install / generate
pnpm install
pnpm --filter @mocco/db prisma:generate

# Migrations
pnpm --filter @mocco/db prisma:push        # dev: push schema (no migration files)
pnpm --filter @mocco/db prisma:migrate     # dev: create + apply migration
pnpm --filter @mocco/db prisma:deploy      # prod: apply existing migrations
pnpm --filter @mocco/db prisma:seed        # seed demo data
pnpm --filter @mocco/db prisma:studio      # open Prisma Studio

# Quality
pnpm --filter @mocco/api lint
pnpm --filter @mocco/web lint
pnpm --filter @mocco/api typecheck
pnpm --filter @mocco/web typecheck
pnpm --filter @mocco/api build
pnpm --filter @mocco/web build
```

---

## Environment variables

All variables live in `.env.example`. The most important ones:

| Var                              | Purpose                                                |
|----------------------------------|--------------------------------------------------------|
| `DATABASE_URL`                   | Postgres connection string used by Prisma              |
| `JWT_ACCESS_SECRET`              | Access-token secret (≥ 32 chars)                       |
| `JWT_REFRESH_SECRET`             | Refresh-token secret (≥ 32 chars)                      |
| `STRIPE_SECRET_KEY`              | Stripe **test** secret key                             |
| `STRIPE_WEBHOOK_SECRET`          | Webhook signing secret                                 |
| `STRIPE_PRICE_*`                 | Stripe price IDs for each plan / billing cycle         |
| `SMTP_*` / `TWILIO_*`            | Email & SMS providers (optional in dev)                |
| `NEXT_PUBLIC_API_URL`            | Frontend → backend base URL                            |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Frontend Stripe publishable key                    |
| `GOOGLE_CLIENT_ID/SECRET`        | OAuth (optional)                                       |

---

## Feature map

### Authentication
- Email / phone + password registration
- Email + phone confirmation codes
- JWT access (15m) + refresh (30d) with rotating refresh tokens
- Per-device sessions, "logout all devices"
- Forgot-password / reset-password flows
- Optional Google OAuth (configure `GOOGLE_*` env)
- bcrypt password hashing, helmet, rate-limiting (Throttler), CSRF-friendly cookie strategy

### Catalog
- Movies / Series / Cartoons / Anime / Documentary categories
- Filters: genre, country, year, rating, duration, type
- Full-text style search (Prisma `contains`, case-insensitive)
- Sort by popularity / rating / new

### Title page
- Poster, trailer, description, cast, director, similar titles
- Reviews with aggregated rating
- For series: seasons → episodes with progress bar

### Player (HLS)
- Play / pause / fullscreen / mute
- Quality / audio track / subtitle selectors
- Skip intro, next episode, playback speed
- Resume from last watched position (saved to DB every few seconds)
- Keyboard shortcuts (Space/k, ←/→, m, f)

### Account
- Profile + avatar, watch history, favorites, watchlist
- Devices management with remote logout
- Change / forgot password

### Subscriptions & payments
- 4 plans: Movies, Series, Movies+Series, Premium Family
- Monthly / yearly pricing
- Stripe Checkout, Webhooks, Customer Portal (cancel / change plan / invoices)
- Payment history & invoices in the account UI

### Admin
- Upload posters and movies (S3 or local fallback)
- CRUD for movies / series / seasons / episodes / genres
- User & subscription management
- Revenue & users analytics endpoints

### Recommendations
- Personalized via genre overlap with favorites + watchlist + 7+ reviews + watch history
- Falls back to "trending" when not enough signal

### Misc
- Multi-language (en / ru), error pages, loading skeletons
- SEO: `sitemap.xml`, `robots.txt`, OpenGraph metadata
- Notifications subsystem (in-app + email hook)
- Legal: `/legal/terms`, `/legal/privacy`, `/help`

---

## Security

- helmet on every API response
- Strict CORS to `CORS_ORIGIN`
- Throttler-based rate limiting (auth endpoints stricter)
- HttpOnly + SameSite cookies for refresh tokens
- Validation via `class-validator` on every DTO
- Role-based access control (`USER` / `ADMIN`)
- Stripe webhook signature verification

---

## Tech stack

| Layer       | Tech                                                                 |
|-------------|----------------------------------------------------------------------|
| Frontend    | Next.js 14, React 18, TypeScript, Tailwind, Framer Motion, Zustand   |
| Backend     | NestJS, Passport, Prisma                                              |
| DB          | PostgreSQL 16                                                         |
| Auth        | JWT + refresh, bcrypt, Google OAuth (optional)                       |
| Payments    | Stripe (Checkout + Webhooks + Portal)                                |
| Player      | hls.js                                                                |
| Tooling     | pnpm workspaces, ESLint, Prettier, Docker                             |

---

## Project status

This is a complete, runnable foundation — every feature listed above has a real
implementation (no stubs). It is intentionally test-mode by default for Stripe / Email /
SMS so you can boot it locally without external accounts. To take it to production:

1. Provide real Stripe keys + price IDs
2. Configure SMTP / Twilio
3. Configure S3 (or keep local upload fallback behind a CDN)
4. Set strong `JWT_*_SECRET` values
5. Run `prisma migrate deploy` against your managed Postgres

---

## License

MIT

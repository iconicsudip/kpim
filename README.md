# AI KPI Dashboard

Upload a CSV, get a live auto-generated KPI dashboard, plus an AI-generated plain-English summary of what the numbers mean. Built with Next.js (App Router), Neon Postgres, Drizzle ORM, Neon Auth (Managed Better Auth), NVIDIA NIM, and Stripe.

## Stack

- **Frontend/Backend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Database:** [Neon](https://neon.tech) (serverless Postgres) via [Drizzle ORM](https://orm.drizzle.team)
- **Auth:** [Neon Auth](https://neon.com/docs/auth/overview) (Neon's managed [Better Auth](https://www.better-auth.com) service) - email/password + Google OAuth
- **Charts:** Recharts
- **CSV parsing:** PapaParse
- **AI:** NVIDIA NIM (OpenAI-compatible API), swappable via env vars, with a fallback model list
- **Billing:** Stripe Checkout + webhooks

There is no Row Level Security here (Neon Auth's identity data lives in its own `neon_auth` schema, managed by Neon, separate from your app tables) - every dashboard-scoped query goes through `getOwnedDashboard()`-style ownership checks in `lib/dashboards.ts` and the API routes. If you add a new query that touches `dashboards`/`data_sources`/`charts`/`ai_summaries`, make sure it's scoped to the authenticated user.

## 1. Create a Neon project + database

1. Sign up at [neon.tech](https://neon.tech) and create a project.
2. Go to **Connection Details** and copy the pooled connection string into `DATABASE_URL` in `.env.local`.

## 2. Set up Neon Auth

1. In your Neon project, open the **Auth** tab and click **Enable Auth** (it's Neon's managed Better Auth service - "Serverless authentication that branches with your database"). Users are stored in a `neon_auth` schema in the same database, which Drizzle doesn't need to know about.
2. On the **Configuration** tab, copy the **Auth URL** into `NEON_AUTH_BASE_URL` in `.env.local`.
3. Generate a cookie secret and put it in `NEON_AUTH_COOKIE_SECRET`:
   ```bash
   openssl rand -base64 32
   ```
4. To enable Google sign-in, go to the **Plugins** tab and add the Google OAuth provider with your Google OAuth client ID/secret.
5. Auth pages live at `/auth/sign-in`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/reset-password` (custom UI in `app/auth/*`, calling `authClient` from `lib/auth/client.ts` directly - not Neon's prebuilt `@neondatabase/auth` UI components, to keep one consistent design system). Route protection is in `proxy.ts` (Next.js 16's replacement for `middleware.ts`).

## 3. Push the database schema

The schema lives in `lib/db/schema.ts` (users, dashboards, data_sources, charts, ai_summaries, dashboard_snapshots). Once `DATABASE_URL` is set:

```bash
npm run db:push
```

This uses `drizzle-kit push` to sync the schema directly to your Neon database (fine for early development). Once the schema stabilizes, switch to migrations:

```bash
npm run db:generate   # writes a SQL migration file to ./drizzle
npm run db:migrate    # applies pending migrations
```

`npm run db:studio` opens Drizzle Studio if you want to browse data visually.

## 4. Get an NVIDIA NIM API key

1. Get a free API key at [build.nvidia.com](https://build.nvidia.com).
2. Set `AI_API_KEY` in `.env.local`. The free tier is rate-limited (~40 req/min) - `lib/ai/getInsight.ts` already falls back through `AI_MODEL_PRIMARY` → `AI_MODEL_FALLBACK_1` → `AI_MODEL_FALLBACK_2`, and degrades to a static message (never blocking the dashboard) if every model fails.
3. To swap providers later (OpenAI, Anthropic, a different NIM model), it's a config change only - `AI_BASE_URL` + `AI_API_KEY` + the three model env vars, no code changes.

## 5. Set up Stripe

1. Create a product + a single recurring price (e.g. $29/mo) in the Stripe Dashboard, copy the price ID into `STRIPE_PRICE_ID`.
2. Copy your secret key into `STRIPE_SECRET_KEY` and publishable key into `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
3. For local webhook testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook`, then put the printed signing secret into `STRIPE_WEBHOOK_SECRET`.
4. Trial gating works from day one even without Stripe configured: every user gets a 14-day trial recorded directly in the database at signup (see `lib/users.ts`), independent of Stripe.

## 6. Run it

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. `npm run build` / `npm run lint` both pass without any of the above configured (env-dependent code paths fail gracefully or lazily at request time, not at build time) - but you'll need real Neon + Neon Auth values for anything past the landing page to actually work.

## Project layout

```
lib/db/schema.ts          Drizzle schema (source of truth for the DB)
lib/db/index.ts           Drizzle client (Neon serverless driver)
lib/auth/server.ts        Neon Auth server instance (createNeonAuth) + getCurrentUser()
lib/auth/client.ts        Neon Auth browser client (createAuthClient)
lib/dashboards.ts         Ownership-checked dashboard queries
lib/csv/                  CSV parsing + column/date-type auto-detection
lib/charts/               Aggregation, default-chart generation, chart data computation
lib/ai/                   getInsight() abstraction + prompt building
lib/share/                Public share-link snapshot logic
lib/stripe/               Stripe client + subscription/trial gating
proxy.ts                  Route protection (Next.js 16's proxy.ts, ex-middleware.ts)
app/auth/                 Sign-in/up, forgot/reset password pages
app/api/auth/[...path]    Neon Auth's API route handler
app/(app)/                Authenticated app shell (dashboard list, builder, billing, account)
app/share/[token]         Public read-only dashboard view
app/api/                  Route handlers
```

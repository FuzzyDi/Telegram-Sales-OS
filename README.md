# Telegram Sales OS (MVP)

Production-oriented SaaS baseline for Uzbekistan market.

## What is implemented now
- Multi-tenant domain model with explicit entities for catalog, offers, orders, order events, shipment/customs, loyalty, usage counters, subscriptions and message logs.
- Working API handlers for:
  - core SaaS CRUD (`/tenants`, `/stores`, `/users`) + `/audit-logs`
  - auth (`/auth/login`, `/me`)
  - catalog import and product CRUD
  - order creation + status transitions with transition guard and append-only `OrderEvent`
  - delivery quotes
  - shipment create/pack/handoff/status/customs
  - payment webhook idempotency via unique `(provider, providerPaymentId)`
  - loyalty program/balance/ledger
  - reports daily/weekly/top-products/customers
  - billing plans/subscription/usage/upgrade/buy-pack
- Worker queue skeleton with retry-after handling for Telegram 429 style failures.
- Plan limit enforcement on store/staff/order creation with order grace window (+20 over cap).
- Admin UI MVP page with login + usage/limits query.

## Defaults used
Node.js 20, TypeScript, Fastify, Prisma, PostgreSQL, Redis, BullMQ, bot-per-store, COD, LOCAL zones, NATIONAL postal manual, INTERNATIONAL off by default.

## Run
```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run test
docker compose up --build
```

## Architecture
- `apps/api`: REST API
- `apps/worker`: queues and retries
- `apps/bot`: Telegram bot polling shell
- `apps/admin-ui`: minimal admin page
- `prisma`: schema + migration + seed
- `docs/*`: decisions, runbook, API, roadmap, monetization

## Acceptance flow
1. Login as `owner@demo.uz / owner123`.
2. Import `seeds/catalog.csv` via `/catalog/import`.
3. Configure delivery zones and NATIONAL postal shipment.
4. Create and advance orders to `COMPLETED`.
5. Track shipment transitions and payment webhook idempotency.
6. Check reports and billing usage endpoints.

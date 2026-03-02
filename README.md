# Telegram Sales OS (MVP)
Production-oriented SaaS baseline for Uzbekistan market.

## Defaults used
Node.js 20, TypeScript, Fastify, Prisma, PostgreSQL, Redis, BullMQ, bot-per-store, COD, LOCAL zones, NATIONAL postal manual, INTERNATIONAL off by default.

## Run
```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run test
docker compose up --build
```

## Architecture
- `apps/api`: REST API
- `apps/worker`: queues and digests
- `apps/bot`: Telegram bot polling shell
- `apps/admin-ui`: minimal admin shell
- `prisma`: schema + seed
- `docs/*`: decisions, runbook, API, roadmap, monetization

## Acceptance flow
1. Login as `owner@demo.uz / owner123`.
2. Import `seeds/catalog.csv`.
3. Configure delivery zones and NATIONAL postal.
4. Create and advance orders to COMPLETED.
5. Check reports and billing usage endpoints.

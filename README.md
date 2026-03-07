# SellGram Monorepo

Production-minded monorepo scaffold for SellGram: Telegram-native store lifecycle platform with **Beta Growth Mode** and **Commercial SaaS foundation** coexisting from day one.

## Stack
- pnpm workspace + turborepo
- Node.js LTS + TypeScript strict
- Fastify API + OpenAPI
- Prisma + PostgreSQL
- Redis + BullMQ
- React + Vite + Tailwind for web apps
- grammY for Telegram bot gateway

## Quick start
```bash
pnpm install
pnpm dev
```

## Workspace layout
- `apps/` runtime apps (landing, merchant, admin, api, bot, worker)
- `packages/` shared libraries (domain, types, sdk, ui, config, utils)
- `infra/` docker, db schema, scripts

## Core principles
- No throwaway MVP architecture.
- Centralized access resolution engine.
- Growth Program with explainability + no auto-downgrade.
- Commercial domain model prepared before billing rollout.


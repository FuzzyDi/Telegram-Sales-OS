# Decisions (ADR-lite)
1. Stack: Node.js 20 + TypeScript + Fastify + Prisma + PostgreSQL + Redis + BullMQ.
2. SaaS multi-tenant model with Tenant->Store separation; not a marketplace.
3. Bot-per-store architecture with per-store token.
4. Telegram Mini App postponed; backend contracts remain WebApp-ready.
5. Payments: COD first, payment ledger kept provider-agnostic.
6. LOCAL delivery uses zones + manual fee override.
7. NATIONAL postal enabled in MVP with manual pricing after packing.
8. INTERNATIONAL disabled by default; customs entities modeled.
9. Order status machine enforced through deterministic transitions.
10. Order events append-only for auditability.
11. Loyalty is ledger-based; balance cache is derived data.
12. Points are earned on COMPLETED and redeem capped at 20% items sum.
13. Messages split into SYSTEM vs MARKETING with separate usage counters.
14. Plan enforcement supports soft/hard limits and grace mode.
15. SYSTEM overage degrades to key templates only (ready/delivered/cancelled).
16. MARKETING overage blocks only marketing traffic.

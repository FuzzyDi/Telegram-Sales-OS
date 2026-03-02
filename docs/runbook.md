# Runbook
- Telegram 429: retry with retry_after via BullMQ delayed jobs.
- Redis down: stop producers, fail-safe to DB pending table.
- Duplicate webhooks: enforce unique (provider, provider_payment_id).
- Migrations: run prisma migrate deploy before app start.
- Limits exceeded: follow grace policy and show upgrade CTA.

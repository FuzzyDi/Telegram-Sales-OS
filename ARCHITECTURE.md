# SellGram Architecture Blueprint

## 1) Executive architecture summary
SellGram is designed as a modular monolith in a monorepo, optimized for 500–1000 stores and smooth evolution from Beta Growth Mode into Commercial SaaS without core rewrites. Domain-first modeling, centralized access policy resolution, and event/audit explainability are built in from v1.

## 2) Monorepo structure
- `apps/landing-web` public conversion landing
- `apps/merchant-web` merchant cabinet and onboarding
- `apps/admin-web` support/ops/admin control plane
- `apps/api` Fastify API + OpenAPI + Prisma adapters
- `apps/bot-gateway` grammY integration boundary
- `apps/worker` BullMQ consumers and periodic jobs
- `packages/domain` domain entities, enums, policies, growth/access engines
- `packages/types` contracts + DTO schemas
- `packages/sdk` typed API client foundation
- `packages/ui` shared UI primitives
- `packages/config` env/feature config contracts
- `packages/utils` common utility functions
- `infra` docker-compose, reverse proxy templates, db schema/migrations strategy

## 3) Domain model summary
Four-layer architecture:
1. Domain: entities, value objects, enums, rules, feature/plan/level codes.
2. Application: use-cases for onboarding, order lifecycle, growth recompute, commercial migration.
3. Infrastructure: Prisma repositories, Redis queue adapters, Telegram/payment adapters.
4. Presentation: REST API, web UIs, bot handlers, storefront endpoints.

## 4) ERD-like summary
| Subsystem | Key entities |
|---|---|
| Auth/Access | User, Session, Role, Permission, Membership, AuthIdentity, LinkedTelegramAccount, TwoFactorPolicy |
| Merchant/Store | Merchant, Store, StoreSettings, StoreBranding, StoreSchedule, StoreChannel, StaffMembership |
| Catalog | Category, Product, ProductImage, ProductVariant, InventoryState |
| Customer | Customer, CustomerProfile, CustomerAddress, CustomerSegment |
| Cart/Checkout/Orders | Cart, CartItem, CheckoutContext, Order, OrderItem, OrderStatusHistory, OrderFulfillment |
| Delivery | DeliveryMethod, DeliveryZone, DeliveryRule |
| Loyalty/Promo | LoyaltyAccount, LoyaltyBalance, PromoCode, PromotionRule, RewardEvent |
| Growth | StoreGrowthProgram, GrowthMetricsSnapshot, GrowthTransitionLog, GrowthRuleRegistry, FeatureGate, FeatureLimitProfile, StoreResolvedAccess |
| Commercial | Plan, PlanVersion, PlanFeatureBinding, PlanLimitProfile, BillingAccount, Subscription, Invoice, InvoiceLine, PaymentTransaction, EarlyAdopterBenefit, CommercialTransitionLog |
| Admin/Ops | AuditLog, AdminActionLog, SupportNote, MerchantFlag, AbuseSignal, ManualOverride |
| Integrations | TelegramBotConnection, TelegramWebhookState, StorefrontLink, ApiKey, WebhookSubscription |
| Media | MediaAsset, UploadSession |

## 5) Access model design
`resolved_access = f(growth_level, plan, operating_mode, manual_overrides, early_adopter, feature_gates, store_status, merchant_status)`

Resolution output includes:
- allowed / denied flag
- effective limits
- source chain (growth/plan/override/benefit)
- explainability reason list

## 6) Growth Program design
Levels: `START -> LAUNCH -> GROWTH -> SCALE -> PARTNER`.
- Auto-upgrade enabled
- Auto-downgrade disabled
- Manual downgrade only through admin override
- Growth snapshot stores metrics, eligible level, next level, progress payload, calc version
- Transition logs store from/to level, type, reason, payload

## 7) Finished Commercial Version design
- Plan + PlanVersion + feature bindings + limit profiles
- Billing foundation entities for subscription/invoice/transaction/refund-ready behavior
- Provider-agnostic payment interface with adapter ports for Payme/CLICK
- Early adopter cohort and grandfathered benefit model from day one

## 8) Beta -> Commercial migration path
1. Store operates in `BETA_GROWTH`
2. Commercial readiness signal is generated
3. Admin/system suggests upgrade
4. Subscription activated (or special partner path)
5. Early adopter benefits applied
6. Store operating mode moves to `COMMERCIAL` or `HYBRID`
7. Access engine recomputes capabilities centrally
8. Migration logs/audit trail retained

## 9) API route map
- Merchant growth/access endpoints
- Admin growth override/recompute/operating mode endpoints
- Public storefront/catalog/cart/checkout endpoints
- Telegram webhook and action endpoints
- Billing foundation endpoints (plan list, readiness, early adopter status)

## 10) Delivery phases
1. Foundation
2. Telegram/storefront
3. Growth program
4. Commercial foundation
5. Admin/support ops
6. Hardening + docs + tests

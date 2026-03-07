-- Demo merchant/store foundation
insert into "Merchant" (id, name, status, "createdAt") values ('m_demo', 'Demo Merchant', 'ACTIVE', now()) on conflict do nothing;
insert into "Store" (id, "merchantId", name, slug, "currencyCode", "operatingMode", "currentGrowthLevel", "createdAt")
values ('s_demo', 'm_demo', 'Demo Store', 'demo-store', 'UZS', 'BETA_GROWTH', 'LAUNCH', now()) on conflict do nothing;

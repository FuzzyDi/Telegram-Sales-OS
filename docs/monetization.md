# Monetization
Plans: FREE/START/PRO/BUSINESS with add-ons and packs.

## Limits (MVP)
- FREE: stores=1, staff=1, offers=10, orders=30, marketing=200, system=800, loyalty off, national off.
- START: stores=1, staff=3, offers=300, orders=300, marketing=2k, system=10k, national on/manual.
- PRO: stores=2, staff=10, offers=2k, orders=2k, marketing=10k, system=50k, loyalty on.
- BUSINESS: stores=10, staff=50, offers=10k, orders=10k, marketing=50k, system=150k.

## Add-ons
International shipping, White-label, Advanced reporting, Marketing+, Extra store pack, Message packs.

## Grace policy
- Marketing exceeded: block marketing only.
- System exceeded: degrade to key status templates.
- Offers/staff/stores exceeded: block creating new entities.
- Orders exceeded: +20 grace then block new order creation.

## Pricing hypothesis
- START: 99k–199k UZS/mo
- PRO: 299k–499k UZS/mo
- BUSINESS: 699k–1.2m UZS/mo
- Trial: 14 days (PRO features, START message caps)


## Enforcement implemented
- Store creation checks `stores_count` hard limit.
- User creation checks `staff_count` hard limit.
- Order creation checks `orders_created` with `orders_created_grace` then hard-blocks.

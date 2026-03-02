import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { id: 'demo_tenant' },
    update: {},
    create: { id: 'demo_tenant', name: 'Demo Tenant', planCode: 'PRO' }
  });

  const store = await prisma.store.upsert({
    where: { code: 'MAIN' },
    update: {},
    create: { code: 'MAIN', tenantId: tenant.id, name: 'Main Store', address: 'Tashkent' }
  });

  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'owner@demo.uz' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'owner@demo.uz',
      passwordHash: await bcrypt.hash('owner123', 10),
      role: 'OWNER'
    }
  });

  const customer = await prisma.customer.create({ data: { tenantId: tenant.id, tgUserId: '10001', name: 'Demo Customer', phone: '+998901112233' } });
  const product = await prisma.product.create({ data: { tenantId: tenant.id, title: 'Футболка базовая', category: 'Одежда', isActive: true } });
  const sku = await prisma.sKU.create({ data: { productId: product.id, skuCode: 'TEE-BASE', attrsJson: { size: 'M', color: 'black' }, weightGrams: 220 } });
  await prisma.offer.create({ data: { storeId: store.id, skuId: sku.id, priceAmount: 99000, availabilityMode: 'IN_STOCK', stockQty: 3, isActive: true } });

  await prisma.deliveryZone.createMany({
    data: [
      { storeId: store.id, name: 'Ташкент — центр', feeAmount: 20000, etaMin: 60, etaMax: 120 },
      { storeId: store.id, name: 'Ташкент — близко', feeAmount: 25000, etaMin: 60, etaMax: 150 }
    ],
    skipDuplicates: true
  });

  await prisma.loyaltyProgram.upsert({
    where: { storeId: store.id },
    update: {},
    create: { storeId: store.id, enabled: true, earnRate: 10, redeemMaxPercent: 20 }
  });

  await prisma.subscription.create({ data: { tenantId: tenant.id, planCode: 'PRO', status: 'ACTIVE', startAt: new Date() } });
  await prisma.usageCounter.createMany({
    data: [
      { tenantId: tenant.id, periodYyyymm: '202603', metricCode: 'orders_created', value: 1 },
      { tenantId: tenant.id, periodYyyymm: '202603', metricCode: 'messages_system_sent', value: 10 }
    ],
    skipDuplicates: true
  });

  await prisma.loyaltyLedger.create({
    data: { tenantId: tenant.id, customerId: customer.id, storeId: store.id, type: 'ADJUST', pointsDelta: 5000, reason: 'seed bonus' }
  });

  await prisma.auditLog.create({
    data: { tenantId: tenant.id, action: 'SEED_INIT', entityType: 'Seed', entityId: tenant.id, payloadJson: { by: 'prisma/seed.ts' } }
  });
}

main().finally(() => prisma.$disconnect());

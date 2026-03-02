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

  await prisma.deliveryZone.createMany({
    data: [
      { storeId: store.id, name: 'Ташкент — центр', feeAmount: 20000, etaMin: 60, etaMax: 120 },
      { storeId: store.id, name: 'Ташкент — близко', feeAmount: 25000, etaMin: 60, etaMax: 150 }
    ],
    skipDuplicates: true
  });
}

main().finally(() => prisma.$disconnect());

import { FastifyInstance } from 'fastify';
import { parse } from 'csv-parse/sync';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

export async function catalogRoutes(app: FastifyInstance) {
  app.post('/catalog/import', { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({ tenantId: z.string(), csv: z.string() }).parse(req.body);
    const rows = parse(body.csv, { columns: true, skip_empty_lines: true }) as any[];
    let imported = 0;

    for (const row of rows) {
      const store = await prisma.store.findUnique({ where: { code: row.store_code } });
      if (!store) continue;
      const product = await prisma.product.create({
        data: {
          tenantId: body.tenantId,
          title: row.product_title,
          description: row.product_description,
          category: row.category,
          mediaJson: row.media_urls?.split('|') ?? [],
          isActive: row.is_active === '1'
        }
      });
      const sku = await prisma.sKU.create({
        data: {
          productId: product.id,
          skuCode: row.sku_code,
          barcode: row.barcode || null,
          attrsJson: row.attrs_json ? JSON.parse(row.attrs_json) : null,
          weightGrams: row.weight_grams ? Number(row.weight_grams) : null,
          isActive: row.is_active === '1'
        }
      });
      await prisma.offer.create({
        data: {
          storeId: store.id,
          skuId: sku.id,
          priceAmount: Number(row.price_uzs),
          availabilityMode: row.availability_mode,
          stockQty: row.stock_qty ? Number(row.stock_qty) : null,
          isActive: row.is_active === '1'
        }
      });
      imported += 1;
    }

    return { imported };
  });

  app.get('/stores/:id/catalog', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    return prisma.offer.findMany({ where: { storeId: id, isActive: true }, include: { sku: { include: { product: true } } } });
  });

  app.get('/products', { preHandler: [app.authenticate] }, async (req) => {
    const { tenantId } = req.query as { tenantId: string };
    return prisma.product.findMany({ where: { tenantId }, include: { skus: true } });
  });

  app.post('/products', { preHandler: [app.authenticate] }, async (req) => {
    const body = z.object({ tenantId: z.string(), title: z.string(), description: z.string().optional(), category: z.string().optional() }).parse(req.body);
    return prisma.product.create({ data: body });
  });

  app.put('/products/:id', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ title: z.string().optional(), description: z.string().optional(), category: z.string().optional(), isActive: z.boolean().optional() }).parse(req.body);
    return prisma.product.update({ where: { id }, data: body });
  });

  app.delete('/products/:id', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    return { deleted: true };
  });
}

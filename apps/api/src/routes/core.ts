import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { assertCanCreateStaff, assertCanCreateStore } from '../services/plan-limits';

async function logAudit(tenantId: string, action: string, entityType: string, entityId: string, actorUserId?: string, payloadJson?: unknown) {
  await prisma.auditLog.create({ data: { tenantId, action, entityType, entityId, actorUserId, payloadJson: payloadJson as any } });
}

export async function coreRoutes(app: FastifyInstance) {
  app.get('/tenants', { preHandler: [app.authenticate] }, async () => prisma.tenant.findMany({ orderBy: { createdAt: 'desc' } }));

  app.post('/tenants', { preHandler: [app.authenticate] }, async (req, reply) => {
    const body = z.object({ name: z.string().min(2), planCode: z.string().default('FREE') }).parse(req.body);
    const tenant = await prisma.tenant.create({ data: body });
    await logAudit(tenant.id, 'TENANT_CREATED', 'Tenant', tenant.id, (req.user as any)?.sub, body);
    return reply.code(201).send(tenant);
  });

  app.get('/stores', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ tenantId: z.string() }).parse(req.query);
    return prisma.store.findMany({ where: { tenantId: q.tenantId }, orderBy: { name: 'asc' } });
  });

  app.post('/stores', { preHandler: [app.authenticate] }, async (req, reply) => {
    const body = z.object({ tenantId: z.string(), code: z.string(), name: z.string(), address: z.string().optional() }).parse(req.body);
    await assertCanCreateStore(body.tenantId);
    const store = await prisma.store.create({ data: body });
    await logAudit(body.tenantId, 'STORE_CREATED', 'Store', store.id, (req.user as any)?.sub, body);
    return reply.code(201).send(store);
  });

  app.get('/users', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ tenantId: z.string() }).parse(req.query);
    return prisma.user.findMany({ where: { tenantId: q.tenantId }, select: { id: true, email: true, role: true, isActive: true, createdAt: true } });
  });

  app.post('/users', { preHandler: [app.authenticate] }, async (req, reply) => {
    const body = z.object({ tenantId: z.string(), email: z.string().email(), password: z.string().min(6), role: z.enum(['OWNER', 'OPERATOR', 'COURIER', 'VIEWER']) }).parse(req.body);
    await assertCanCreateStaff(body.tenantId);
    const user = await prisma.user.create({ data: { tenantId: body.tenantId, email: body.email, role: body.role, passwordHash: await bcrypt.hash(body.password, 10) } });
    await logAudit(body.tenantId, 'USER_CREATED', 'User', user.id, (req.user as any)?.sub, { email: body.email, role: body.role });
    return reply.code(201).send({ id: user.id, email: user.email, role: user.role });
  });


  app.put('/stores/:id', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const body = z.object({ name: z.string().optional(), address: z.string().optional(), isActive: z.boolean().optional() }).parse(req.body);
    const updated = await prisma.store.update({ where: { id }, data: body });
    await logAudit(updated.tenantId, 'STORE_UPDATED', 'Store', id, (req.user as any)?.sub, body);
    return updated;
  });

  app.delete('/users/:id', { preHandler: [app.authenticate] }, async (req) => {
    const { id } = req.params as { id: string };
    const user = await prisma.user.update({ where: { id }, data: { isActive: false } });
    await logAudit(user.tenantId, 'USER_DEACTIVATED', 'User', id, (req.user as any)?.sub);
    return { deactivated: true };
  });

  app.get('/audit-logs', { preHandler: [app.authenticate] }, async (req) => {
    const q = z.object({ tenantId: z.string(), limit: z.coerce.number().int().min(1).max(200).default(50) }).parse(req.query);
    return prisma.auditLog.findMany({ where: { tenantId: q.tenantId }, orderBy: { createdAt: 'desc' }, take: q.limit });
  });
}

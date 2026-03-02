import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/login', async (req, reply) => {
    const body = req.body as { tenantId: string; email: string; password: string };
    const user = await prisma.user.findUnique({ where: { tenantId_email: { tenantId: body.tenantId, email: body.email } } });
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) return reply.unauthorized();
    const token = app.jwt.sign({ sub: user.id, tenantId: user.tenantId, role: user.role });
    return { token };
  });

  app.get('/me', { preHandler: [app.authenticate] }, async (req) => req.user);
}

import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import sensible from '@fastify/sensible';
import { env } from './lib/env';
import { authRoutes } from './routes/auth';
import { catalogRoutes } from './routes/catalog';
import { orderRoutes } from './routes/orders';
import { billingRoutes } from './routes/billing';
import { reportsRoutes } from './routes/reports';
import { coreRoutes } from './routes/core';

const app = Fastify({ logger: true });

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: any;
  }
}

app.register(cors);
app.register(sensible);
app.register(jwt, { secret: env.jwtSecret });
app.decorate('authenticate', async (req: any, reply: any) => {
  try {
    await req.jwtVerify();
  } catch {
    reply.unauthorized();
  }
});

app.register(authRoutes);
app.register(coreRoutes);
app.register(catalogRoutes);
app.register(orderRoutes);
app.register(billingRoutes);
app.register(reportsRoutes);

app.get('/health', async () => ({ ok: true }));

app.listen({ port: env.port, host: '0.0.0.0' });

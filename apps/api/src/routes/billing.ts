import { FastifyInstance } from 'fastify';

export async function billingRoutes(app: FastifyInstance) {
  app.get('/billing/plans', { preHandler: [app.authenticate] }, async () => ([
    { code: 'FREE' }, { code: 'START' }, { code: 'PRO' }, { code: 'BUSINESS' }
  ]));
  app.get('/billing/subscription', { preHandler: [app.authenticate] }, async () => ({ plan: 'FREE' }));
  app.get('/billing/usage', { preHandler: [app.authenticate] }, async () => ({ period: '202601', metrics: [] }));
  app.post('/billing/upgrade', { preHandler: [app.authenticate] }, async () => ({ queued: true }));
  app.post('/billing/buy-pack', { preHandler: [app.authenticate] }, async () => ({ queued: true }));
}

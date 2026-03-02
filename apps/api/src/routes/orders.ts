import { FastifyInstance } from 'fastify';

const actions = ['accept','start-picking','propose-changes','customer-confirm','mark-ready','handoff','delivered','complete','cancel'];

export async function orderRoutes(app: FastifyInstance) {
  app.post('/orders', { preHandler: [app.authenticate] }, async () => ({ created: true }));
  app.get('/orders/:id', { preHandler: [app.authenticate] }, async () => ({ id: 'stub' }));
  for (const action of actions) {
    app.post(`/orders/:id/${action}`, { preHandler: [app.authenticate] }, async () => ({ action, ok: true }));
  }

  app.post('/delivery/quote', { preHandler: [app.authenticate] }, async () => ({ fee: null }));
  app.put('/stores/:id/delivery-policy', { preHandler: [app.authenticate] }, async () => ({ updated: true }));
  app.get('/delivery-zones', { preHandler: [app.authenticate] }, async () => []);
  app.post('/delivery-zones', { preHandler: [app.authenticate] }, async () => ({ created: true }));

  app.post('/orders/:id/shipments', { preHandler: [app.authenticate] }, async () => ({ created: true }));
  app.post('/shipments/:id/pack', { preHandler: [app.authenticate] }, async () => ({ ok: true }));
  app.post('/shipments/:id/handoff', { preHandler: [app.authenticate] }, async () => ({ ok: true }));
  app.post('/shipments/:id/status', { preHandler: [app.authenticate] }, async () => ({ ok: true }));
  app.put('/shipments/:id/customs', { preHandler: [app.authenticate] }, async () => ({ ok: true }));

  app.post('/payments/webhook/:provider', async () => ({ ok: true }));

  app.get('/stores/:id/loyalty-program', { preHandler: [app.authenticate] }, async () => ({ enabled: true }));
  app.put('/stores/:id/loyalty-program', { preHandler: [app.authenticate] }, async () => ({ updated: true }));
  app.get('/customers/:id/loyalty-balance', { preHandler: [app.authenticate] }, async () => ({ points: 0 }));
  app.get('/customers/:id/loyalty-ledger', { preHandler: [app.authenticate] }, async () => ([]));
}

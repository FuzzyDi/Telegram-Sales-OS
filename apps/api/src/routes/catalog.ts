import { FastifyInstance } from 'fastify';

export async function catalogRoutes(app: FastifyInstance) {
  app.post('/catalog/import', { preHandler: [app.authenticate] }, async () => ({ imported: true }));
  app.get('/stores/:id/catalog', { preHandler: [app.authenticate] }, async () => ({ items: [] }));
  app.get('/products', { preHandler: [app.authenticate] }, async () => []);
  app.post('/products', { preHandler: [app.authenticate] }, async () => ({ created: true }));
  app.put('/products/:id', { preHandler: [app.authenticate] }, async () => ({ updated: true }));
  app.delete('/products/:id', { preHandler: [app.authenticate] }, async () => ({ deleted: true }));
}

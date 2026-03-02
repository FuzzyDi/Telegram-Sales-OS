import { FastifyInstance } from 'fastify';

export async function reportsRoutes(app: FastifyInstance) {
  app.get('/reports/daily', { preHandler: [app.authenticate] }, async () => ({ orders_placed: 0 }));
  app.get('/reports/weekly', { preHandler: [app.authenticate] }, async () => ({ orders_completed: 0 }));
  app.get('/reports/top-products', { preHandler: [app.authenticate] }, async () => ([]));
  app.get('/reports/customers', { preHandler: [app.authenticate] }, async () => ({ new_customers: 0, returning_customers: 0 }));
}

import Fastify from 'fastify';

const app = Fastify({ logger: true });

app.get('/health', async () => ({ status: 'ok', service: 'api' }));

app.get('/api/v1/stores/:storeId/growth-program', async (request) => ({
  storeId: request.params.storeId,
  currentLevel: 'START',
  highestLevelReached: 'START',
  operatingMode: 'BETA_GROWTH'
}));

app.get('/api/v1/stores/:storeId/growth-program/transitions', async () => ({ items: [] }));
app.get('/api/v1/stores/:storeId/resolved-access', async () => ({ features: [] }));
app.get('/api/v1/stores/:storeId/limits', async () => ({ limits: {} }));
app.get('/api/v1/stores/:storeId/commercial-readiness', async () => ({ readiness: 'NOT_READY' }));
app.get('/api/v1/stores/:storeId/early-adopter-benefits', async () => ({ benefits: [] }));

app.post('/api/v1/admin/stores/:storeId/growth-program/recalculate', async () => ({ queued: true }));
app.post('/api/v1/admin/stores/:storeId/growth-program/override', async () => ({ applied: true }));
app.delete('/api/v1/admin/stores/:storeId/growth-program/override', async () => ({ removed: true }));
app.post('/api/v1/admin/stores/:storeId/operating-mode', async () => ({ changed: true }));
app.post('/api/v1/admin/stores/:storeId/feature-overrides', async () => ({ changed: true }));
app.post('/api/v1/admin/stores/:storeId/commercial-transition/suggest', async () => ({ suggested: true }));
app.post('/api/v1/admin/stores/:storeId/commercial-transition/activate', async () => ({ activated: true }));

app.get('/api/v1/public/storefront/:slug', async () => ({ slug: 'demo-store', published: true }));
app.get('/api/v1/public/storefront/:slug/products', async () => ({ items: [] }));
app.post('/api/v1/public/storefront/:slug/cart', async () => ({ cartId: 'demo-cart' }));
app.post('/api/v1/public/storefront/:slug/checkout', async () => ({ orderId: 'demo-order' }));

app.post('/api/v1/integrations/telegram/webhook', async () => ({ accepted: true }));
app.post('/api/v1/integrations/telegram/actions', async () => ({ accepted: true }));

app.listen({ port: 3001, host: '0.0.0.0' });

import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });
export const messageQueue = new Queue('telegram-messages', { connection });

new Worker('telegram-messages', async (job) => {
  if (job.name === 'send') {
    return { sent: true, payload: job.data };
  }
}, { connection });

console.log('worker started');

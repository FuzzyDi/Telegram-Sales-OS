import { JobsOptions, Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });
export const messageQueue = new Queue('telegram-messages', { connection });

async function sendTelegramMock(payload: any) {
  if (payload.force429) {
    const err: any = new Error('Too Many Requests');
    err.retryAfter = payload.retryAfter ?? 2;
    throw err;
  }
  return { sent: true };
}

new Worker('telegram-messages', async (job) => {
  if (job.name !== 'send') return;
  try {
    return await sendTelegramMock(job.data);
  } catch (error: any) {
    if (error.retryAfter) {
      const opts: JobsOptions = { delay: Number(error.retryAfter) * 1000 };
      await messageQueue.add('send', { ...job.data, force429: false }, opts);
      return { requeued: true };
    }
    throw error;
  }
}, { connection, concurrency: 5 });

console.log('worker started');

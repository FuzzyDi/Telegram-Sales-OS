import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379'
};

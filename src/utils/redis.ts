import Redis from 'ioredis';
import { env } from '../config/env';
import logger from './logger';

export const redis = new Redis({
  host: env.REDIS_HOST,
  port: parseInt(env.REDIS_PORT, 10),
  password: env.REDIS_PASSWORD,
  lazyConnect: true,
});

export const connectRedis = async () => {
  try {
    await redis.connect();
    logger.info('✅ Connected to Redis');
  } catch (error) {
    logger.error('❌ Failed to connect to Redis:', error);
    // We might not want to kill the process if Redis is just for caching
    // but for now let's log it.
  }
};

redis.on('error', (err) => {
  logger.error('Redis error:', err);
});

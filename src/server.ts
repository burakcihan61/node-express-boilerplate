import app from './app';
import { env } from './config/env';
import logger from './utils/logger';
import { PrismaClient } from '@prisma/client';
import { connectRedis } from './utils/redis';

const prisma = new PrismaClient();

const startServer = async () => {
  try {
    await prisma.$connect();
    logger.info('✅ Connected to Database');

    await connectRedis();

    app.listen(env.PORT, () => {
      logger.info(`🚀 Server running on port ${env.PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

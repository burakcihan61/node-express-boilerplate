import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import logger from '../utils/logger';

const prisma = new PrismaClient();

const createUser = async () => {
  try {
    const email = 'admin@example.com';
    const password = 'password123';
    const name = 'Admin User';

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      logger.info('User already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'ADMIN',
      },
    });

    logger.info(`✅ User created: ${user.email}`);
  } catch (error) {
    logger.error('❌ Error creating user:', error);
  } finally {
    await prisma.$disconnect();
  }
};

createUser();

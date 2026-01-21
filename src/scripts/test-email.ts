import { register } from '@/modules/auth/auth.service';
import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import logger from '@/utils/logger';

const prisma = new PrismaClient();

const testEmailIntegration = async () => {
    try {
        logger.info('🧪 Starting Email Integration Test...');

        const email = faker.internet.email();
        const password = 'password123';
        const name = faker.person.fullName();

        logger.info(`👤 Registering test user: ${email}`);

        // This calls the register service which sends the email
        const result = await register({ email, password, name });

        logger.info(`✅ User registered successfully. ID: ${result.user.id}`);
        logger.info('📧 Check the logs above for the "Preview URL" from Ethereal Email.');

        // Cleanup
        await prisma.user.delete({ where: { id: result.user.id } });
        logger.info('🧹 Test user deleted.');

    } catch (error) {
        logger.error('❌ Email integration test failed:', error);
    } finally {
        await prisma.$disconnect();
    }
};

testEmailIntegration();

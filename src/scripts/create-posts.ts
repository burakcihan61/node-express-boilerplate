import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const createPosts = async () => {
  try {
    console.log('🌱 Starting post seeding...');

    const email = 'author@example.com';

    // 1. Cleanup existing user and posts
    console.log(`🧹 Checking for existing user: ${email}`);
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.log('🗑️ User found. Deleting related posts...');
      await prisma.post.deleteMany({
        where: { authorId: existingUser.id },
      });
      console.log('🗑️ Deleting user...');
      await prisma.user.delete({
        where: { id: existingUser.id },
      });
      console.log('✅ Cleanup complete.');
    }

    // 2. Create new user with hashed password
    console.log('👤 Creating fresh author user...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: 'Author User',
        role: 'USER',
      },
    });
    console.log(`👤 Created user: ${user.email} (${user.id})`);

    // 3. Create posts
    const postsToCreate = 10;
    console.log(`📝 Creating ${postsToCreate} posts...`);

    for (let i = 0; i < postsToCreate; i++) {
      await prisma.post.create({
        data: {
          title: faker.lorem.sentence(),
          content: faker.lorem.paragraphs(2),
          published: faker.datatype.boolean(),
          authorId: user.id,
        },
      });
    }

    console.log('✅ Post seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding posts:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
};

createPosts();

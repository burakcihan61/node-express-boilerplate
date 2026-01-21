import request from 'supertest';
import app from '../app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

let token: string;
let userId: string;
let postId: string;

beforeAll(async () => {
  await prisma.$connect();
  // Clean up
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  // Create a user for testing
  const userRes = await request(app).post('/api/auth/register').send({
    email: 'posttester@example.com',
    password: 'password123',
    name: 'Post Tester',
  });

  token = userRes.body.data.token;
  userId = userRes.body.data.user.id;
});

afterAll(async () => {
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

describe('Posts Endpoints', () => {
  const testPost = {
    title: 'Test Post Title',
    content: 'This is a test post content.',
    published: true,
  };

  it('should create a new post', async () => {
    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send(testPost);

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data.post).toHaveProperty('title', testPost.title);
    expect(res.body.data.post).toHaveProperty('content', testPost.content);
    expect(res.body.data.post).toHaveProperty('authorId', userId);

    postId = res.body.data.post.id;
  });

  it('should not create a post without auth', async () => {
    const res = await request(app).post('/api/posts').send(testPost);
    expect(res.status).toBe(401);
  });

  it('should get all posts', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body.data.posts).toBeInstanceOf(Array);
    expect(res.body.data.posts.length).toBeGreaterThan(0);
  });

  it('should get a post by id', async () => {
    const res = await request(app).get(`/api/posts/${postId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.post).toHaveProperty('id', postId);
  });

  it('should update a post', async () => {
    const updatedData = {
      title: 'Updated Title',
    };

    const res = await request(app)
      .put(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`)
      .send(updatedData);

    expect(res.status).toBe(200);
    expect(res.body.data.post).toHaveProperty('title', updatedData.title);
  });

  it('should delete a post', async () => {
    const res = await request(app)
      .delete(`/api/posts/${postId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);

    // Verify it's gone
    const getRes = await request(app).get(`/api/posts/${postId}`);
    expect(getRes.status).toBe(404);
  });
});

import { redis } from '../utils/redis';

describe('Redis Connection', () => {
  afterAll(async () => {
    await redis.quit();
  });

  it('should connect to redis and set/get a value', async () => {
    const key = 'test-key';
    const value = 'hello-redis';

    await redis.set(key, value);
    const result = await redis.get(key);

    expect(result).toBe(value);

    // Clean up
    await redis.del(key);
  });
});

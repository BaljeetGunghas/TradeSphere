import redis from 'redis';
import { createAdapter, RedisAdapter } from '@socket.io/redis-adapter';
import { createLogger } from '../../utils/logger.js';
import { config } from '../../config/index.js';

const logger = createLogger('RedisAdapter');

export interface RedisAdapterConfig {
  pubClient: redis.RedisClient;
  subClient: redis.RedisClient;
  key?: string;
  requestsTimeout?: number;
}

export async function createRedisAdapter(config: RedisAdapterConfig): Promise<RedisAdapter> {
  try {
    const adapter = createAdapter(config.pubClient, config.subClient, {
      key: config.key || 'tradesphere:socket.io',
      requestsTimeout: config.requestsTimeout || 5000,
    });

    logger.info('Redis adapter created successfully', {
      key: config.key || 'tradesphere:socket.io',
    });

    return adapter;
  } catch (error) {
    logger.error('Failed to create Redis adapter', error);
    throw error;
  }
}

export async function createRedisClients(): Promise<{
  pubClient: redis.RedisClient;
  subClient: redis.RedisClient;
}> {
  try {
    const pubClient = redis.createClient({
      url: config.redis.url,
      password: config.redis.password,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            logger.error('Redis connection failed after 10 retries');
            return new Error('Redis retry limit exceeded');
          }
          return Math.min(retries * 50, 500);
        },
      },
    });

    const subClient = pubClient.duplicate();

    pubClient.on('error', (err: any) => {
      logger.error('Redis pub client error', err);
    });

    subClient.on('error', (err: any) => {
      logger.error('Redis sub client error', err);
    });

    pubClient.on('connect', () => {
      logger.info('Redis pub client connected');
    });

    subClient.on('connect', () => {
      logger.info('Redis sub client connected');
    });

    pubClient.on('ready', () => {
      logger.info('Redis pub client ready');
    });

    subClient.on('ready', () => {
      logger.info('Redis sub client ready');
    });

    await Promise.all([pubClient.connect(), subClient.connect()]);

    logger.info('Redis clients connected successfully');

    return { pubClient, subClient };
  } catch (error) {
    logger.error('Failed to create Redis clients', error);
    throw error;
  }
}

export async function disconnectRedisClients(
  pubClient: redis.RedisClient,
  subClient: redis.RedisClient
): Promise<void> {
  try {
    await Promise.all([pubClient.quit(), subClient.quit()]);
    logger.info('Redis clients disconnected successfully');
  } catch (error) {
    logger.error('Failed to disconnect Redis clients', error);
    throw error;
  }
}

export async function getRedisHealth(pubClient: redis.RedisClient): Promise<boolean> {
  try {
    const pong = await pubClient.ping();
    return pong === 'PONG';
  } catch (error) {
    logger.error('Redis health check failed', error);
    return false;
  }
}

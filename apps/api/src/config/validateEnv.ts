import { createLogger } from '../utils/logger.js';

const logger = createLogger('EnvValidator');

export interface ValidatedEnv {
  node: string;
  env: string;
  port: number;
  apiPrefix: string;
  mongoUri: string;
  redisUrl: string;
  jwtSecret: string;
  jwtRefreshSecret: string;
  frontendUrl: string;
}

export function validateEnv(): ValidatedEnv {
  const env = process.env;
  const errors: string[] = [];

  // Check required environment variables
  const required = [
    'NODE_ENV',
    'API_PORT',
    'MONGODB_URI',
    'REDIS_URL',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
  ];

  for (const variable of required) {
    if (!env[variable]) {
      errors.push(`Missing required environment variable: ${variable}`);
    }
  }

  if (errors.length > 0) {
    logger.error('Environment validation failed:');
    errors.forEach((error) => logger.error(`  - ${error}`));
    throw new Error('Invalid environment configuration');
  }

  const port = parseInt(env.API_PORT || '3001', 10);
  if (isNaN(port) || port < 1 || port > 65535) {
    throw new Error('API_PORT must be a valid port number');
  }

  const nodeEnv = env.NODE_ENV || 'development';
  if (!['development', 'production', 'staging', 'test'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be one of: development, production, staging, test');
  }

  logger.info('Environment validation passed');
  logger.info(`  - Node Environment: ${nodeEnv}`);
  logger.info(`  - API Port: ${port}`);
  logger.info(`  - MongoDB: ${env.MONGODB_URI?.replace(/:[^@]+@/, ':**@') || 'N/A'}`);
  logger.info(`  - Redis: ${env.REDIS_URL?.replace(/:[^@]+@/, ':**@') || 'N/A'}`);

  return {
    node: nodeEnv,
    env: env.ENVIRONMENT || nodeEnv,
    port,
    apiPrefix: env.API_PREFIX || '/api/v1',
    mongoUri: env.MONGODB_URI || '',
    redisUrl: env.REDIS_URL || '',
    jwtSecret: env.JWT_SECRET || '',
    jwtRefreshSecret: env.JWT_REFRESH_SECRET || '',
    frontendUrl: env.FRONTEND_URL || 'http://localhost:3000',
  };
}

export async function validateConnections(
  mongoUri: string,
  redisUrl: string
): Promise<{ mongo: boolean; redis: boolean }> {
  const results = { mongo: false, redis: false };

  // Validate MongoDB connection string
  try {
    if (!mongoUri.includes('mongodb')) {
      throw new Error('Invalid MongoDB URI format');
    }
    results.mongo = true;
    logger.info('MongoDB URI validation passed');
  } catch (error) {
    logger.error('MongoDB URI validation failed:', error);
  }

  // Validate Redis connection string
  try {
    if (!redisUrl.includes('redis')) {
      throw new Error('Invalid Redis URL format');
    }
    results.redis = true;
    logger.info('Redis URL validation passed');
  } catch (error) {
    logger.error('Redis URL validation failed:', error);
  }

  return results;
}

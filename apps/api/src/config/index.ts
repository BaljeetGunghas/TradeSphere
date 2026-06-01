/**
 * Application Configuration
 */

import dotenv from 'dotenv';

dotenv.config();

const requiredEnvVars = [
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
];

// Validate required environment variables
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',

  server: {
    port: parseInt(process.env.API_PORT || '3001'),
    host: process.env.API_HOST || 'localhost',
  },

  api: {
    prefix: process.env.API_PREFIX || '/api/v1',
  },

  database: {
    uri: process.env.MONGODB_URI!,
    poolSize: parseInt(process.env.MONGODB_POOL_SIZE || '50'),
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    password: process.env.REDIS_PASSWORD,
  },

  jwt: {
    secret: process.env.JWT_SECRET!,
    refreshSecret: process.env.JWT_REFRESH_SECRET!,
    accessTokenExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
    refreshTokenExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
  },

  cors: {
    origins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
  },

  email: {
    service: process.env.EMAIL_SERVICE,
    from: process.env.EMAIL_FROM || 'noreply@tradesphere.com',
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASSWORD,
  },

  encryption: {
    key: process.env.ENCRYPTION_KEY,
    iv: process.env.ENCRYPTION_IV,
  },

  aws: {
    region: process.env.AWS_REGION || 'ap-south-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    s3Bucket: process.env.AWS_S3_BUCKET,
  },

  sentry: {
    dsn: process.env.SENTRY_DSN,
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000'),
  },

  session: {
    timeoutMs: parseInt(process.env.SESSION_TIMEOUT_MS || '1800000'),
    cookieSecure: process.env.SESSION_COOKIE_SECURE === 'true',
  },

  features: {
    copyTrading: process.env.FEATURE_COPY_TRADING === 'true',
    optionsTrading: process.env.FEATURE_OPTIONS_TRADING === 'true',
    aiAssistant: process.env.FEATURE_AI_ASSISTANT === 'true',
  },
};

// Validate and export
Object.freeze(config);

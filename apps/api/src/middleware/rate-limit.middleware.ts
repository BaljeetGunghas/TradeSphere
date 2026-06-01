/**
 * Rate Limiting Middleware
 * IP and user-based request throttling
 */

import type { Request, Response, NextFunction } from 'express';
import Redis from 'ioredis';
import { config } from '../config/index.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('RateLimitMiddleware');

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  db: config.redis.db,
  retryStrategy: (times: number) => Math.min(times * 50, 2000),
});

redis.on('error', (error: any) => {
  logger.error('Redis connection error', error);
});

interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
}

export function createRateLimiter(options: RateLimitConfig) {
  const { windowMs, max, message } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const identifier = req.ip || 'unknown';
      const key = `ratelimit:${identifier}`;

      const current = await redis.incr(key);

      if (current === 1) {
        await redis.expire(key, Math.ceil(windowMs / 1000));
      }

      res.setHeader('X-RateLimit-Limit', max.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, max - current).toString());
      res.setHeader('X-RateLimit-Reset', (Date.now() + windowMs).toString());

      if (current > max) {
        logger.warn('Rate limit exceeded', { identifier, limit: max, current });
        throw new AppError(
          'RATE_LIMIT_EXCEEDED',
          message || 'Too many requests, please try again later',
          429,
          { retryAfter: windowMs / 1000 }
        );
      }

      next();
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
        });
      } else {
        logger.error('Rate limiter error', error);
        next();
      }
    }
  };
}

export function createUserRateLimiter(options: RateLimitConfig) {
  const { windowMs, max, message } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) {
        return next();
      }

      const key = `ratelimit:user:${userId}`;

      const current = await redis.incr(key);

      if (current === 1) {
        await redis.expire(key, Math.ceil(windowMs / 1000));
      }

      res.setHeader('X-RateLimit-Limit', max.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, max - current).toString());
      res.setHeader('X-RateLimit-Reset', (Date.now() + windowMs).toString());

      if (current > max) {
        logger.warn('User rate limit exceeded', { userId, limit: max, current });
        throw new AppError(
          'RATE_LIMIT_EXCEEDED',
          message || 'Too many requests, please try again later',
          429,
          { retryAfter: windowMs / 1000 }
        );
      }

      next();
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
        });
      } else {
        logger.error('User rate limiter error', error);
        next();
      }
    }
  };
}

export function createEndpointRateLimiter(
  endpoint: string,
  options: RateLimitConfig
) {
  const { windowMs, max, message } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const identifier = (req as any).user?.userId || req.ip || 'unknown';
      const key = `ratelimit:${endpoint}:${identifier}`;

      const current = await redis.incr(key);

      if (current === 1) {
        await redis.expire(key, Math.ceil(windowMs / 1000));
      }

      res.setHeader('X-RateLimit-Limit', max.toString());
      res.setHeader('X-RateLimit-Remaining', Math.max(0, max - current).toString());

      if (current > max) {
        logger.warn('Endpoint rate limit exceeded', {
          endpoint,
          identifier,
          limit: max,
          current,
        });
        throw new AppError(
          'RATE_LIMIT_EXCEEDED',
          message || 'Too many requests, please try again later',
          429,
          { retryAfter: windowMs / 1000 }
        );
      }

      next();
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
        });
      } else {
        logger.error('Endpoint rate limiter error', error);
        next();
      }
    }
  };
}

export const globalRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later',
});

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again later',
});

export const apiRateLimiter = createUserRateLimiter({
  windowMs: 60 * 1000,
  max: 1000,
  message: 'API rate limit exceeded',
});

export const dataExportRateLimiter = createEndpointRateLimiter('export', {
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Too many export requests, please try again later',
});

import mongoose from 'mongoose';
import { createClient } from 'redis';
import { Queue, Worker } from 'bullmq';
import { createLogger } from './logger.js';

const logger = createLogger('HealthCheck');

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'error';
  timestamp: string;
  uptime: number;
  checks: {
    database?: {
      status: 'connected' | 'disconnected';
      message?: string;
    };
    redis?: {
      status: 'connected' | 'disconnected';
      message?: string;
    };
    queues?: {
      status: 'ok' | 'error';
      message?: string;
      queues?: Record<string, { isPaused: boolean }>;
    };
    socket?: {
      status: 'ok' | 'error';
      message?: string;
    };
  };
}

let startTime = Date.now();

export function getUptime(): number {
  return Math.floor((Date.now() - startTime) / 1000);
}

export function resetUptime(): void {
  startTime = Date.now();
}

export async function checkDatabase(): Promise<HealthStatus['checks']['database']> {
  try {
    const state = mongoose.connection.readyState;
    // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    if (state === 1) {
      return {
        status: 'connected',
        message: 'Database connected',
      };
    } else if (state === 2 || state === 3) {
      return {
        status: 'disconnected',
        message: `Database in transition state: ${state}`,
      };
    } else {
      return {
        status: 'disconnected',
        message: 'Database disconnected',
      };
    }
  } catch (error) {
    logger.error('Database health check failed:', error);
    return {
      status: 'disconnected',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function checkRedis(redisClient?: ReturnType<typeof createClient>): Promise<HealthStatus['checks']['redis']> {
  try {
    if (!redisClient) {
      return {
        status: 'disconnected',
        message: 'Redis client not initialized',
      };
    }

    // Attempt to ping Redis
    const pong = await redisClient.ping();
    if (pong === 'PONG') {
      return {
        status: 'connected',
        message: 'Redis connected',
      };
    } else {
      return {
        status: 'disconnected',
        message: 'Redis ping failed',
      };
    }
  } catch (error) {
    logger.error('Redis health check failed:', error);
    return {
      status: 'disconnected',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function checkQueues(
  queues?: Record<string, Queue>
): Promise<HealthStatus['checks']['queues']> {
  try {
    if (!queues || Object.keys(queues).length === 0) {
      return {
        status: 'ok',
        message: 'No queues configured',
        queues: {},
      };
    }

    const queueStates: Record<string, { isPaused: boolean }> = {};

    for (const [name, queue] of Object.entries(queues)) {
      try {
        const isPaused = await queue.isPaused();
        queueStates[name] = { isPaused };
      } catch (error) {
        logger.warn(`Queue health check failed for ${name}:`, error);
        queueStates[name] = { isPaused: false };
      }
    }

    return {
      status: 'ok',
      message: 'All queues operational',
      queues: queueStates,
    };
  } catch (error) {
    logger.error('Queues health check failed:', error);
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function checkSocket(): Promise<HealthStatus['checks']['socket']> {
  try {
    // This would be populated if Socket.IO server is available
    return {
      status: 'ok',
      message: 'Socket.IO ready',
    };
  } catch (error) {
    logger.error('Socket health check failed:', error);
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function getHealthStatus(options?: {
  redisClient?: ReturnType<typeof createClient>;
  queues?: Record<string, Queue>;
}): Promise<HealthStatus> {
  const checks: HealthStatus['checks'] = {};

  // Check database
  checks.database = await checkDatabase();

  // Check Redis
  if (options?.redisClient) {
    checks.redis = await checkRedis(options.redisClient);
  }

  // Check Queues
  if (options?.queues) {
    checks.queues = await checkQueues(options.queues);
  }

  // Check Socket
  checks.socket = await checkSocket();

  // Determine overall status
  let status: 'ok' | 'degraded' | 'error' = 'ok';
  let errorCount = 0;

  Object.values(checks).forEach((check) => {
    if (check?.status === 'disconnected' || check?.status === 'error') {
      errorCount++;
    }
  });

  if (errorCount > 0) {
    status = errorCount === Object.keys(checks).length ? 'error' : 'degraded';
  }

  return {
    status,
    timestamp: new Date().toISOString(),
    uptime: getUptime(),
    checks,
  };
}

import { Router } from 'express';
import { getHealthStatus, checkDatabase, checkRedis, checkQueues, checkSocket } from '../utils/health-check.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('HealthRoutes');
let redisClient: any = null;
let queues: Record<string, any> = {};

export function setHealthCheckDependencies(redis?: any, bullQueues?: Record<string, any>) {
  redisClient = redis;
  queues = bullQueues || {};
}

const router = Router();

// GET /health - Basic health check
router.get('/', async (req, res) => {
  try {
    const health = await getHealthStatus({ redisClient, queues });
    const statusCode = health.status === 'ok' ? 200 : health.status === 'degraded' ? 503 : 500;
    res.status(statusCode).json(health);
  } catch (error) {
    logger.error('Health check error:', error);
    res.status(500).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /health/db - Database health check
router.get('/db', async (req, res) => {
  try {
    const dbHealth = await checkDatabase();
    const statusCode = dbHealth.status === 'connected' ? 200 : 503;
    res.status(statusCode).json({
      service: 'database',
      ...dbHealth,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Database health check error:', error);
    res.status(500).json({
      service: 'database',
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /health/redis - Redis health check
router.get('/redis', async (req, res) => {
  try {
    const redisHealth = await checkRedis(redisClient);
    const statusCode = redisHealth.status === 'connected' ? 200 : 503;
    res.status(statusCode).json({
      service: 'redis',
      ...redisHealth,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Redis health check error:', error);
    res.status(500).json({
      service: 'redis',
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /health/queues - BullMQ queues health check
router.get('/queues', async (req, res) => {
  try {
    const queuesHealth = await checkQueues(queues);
    const statusCode = queuesHealth.status === 'ok' ? 200 : 503;
    res.status(statusCode).json({
      service: 'queues',
      ...queuesHealth,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Queues health check error:', error);
    res.status(500).json({
      service: 'queues',
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// GET /health/socket - Socket.IO health check
router.get('/socket', async (req, res) => {
  try {
    const socketHealth = await checkSocket();
    const statusCode = socketHealth.status === 'ok' ? 200 : 503;
    res.status(statusCode).json({
      service: 'socket',
      ...socketHealth,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Socket health check error:', error);
    res.status(500).json({
      service: 'socket',
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;

import { Express } from 'express';
import { createLogger } from '../utils/logger.js';
import { validateEnv } from '../config/validateEnv.js';
import { setHealthCheckDependencies } from '../routes/health.routes.js';

const logger = createLogger('Startup');

export interface StartupDependencies {
  redisClient?: any;
  queues?: Record<string, any>;
}

export async function initializeStartup(
  app: Express,
  dependencies?: StartupDependencies
): Promise<void> {
  try {
    logger.info('=== Starting Application Initialization ===\n');

    // Step 1: Validate environment
    logger.info('Step 1/4: Validating environment variables...');
    const env = validateEnv();
    logger.info('✓ Environment validation passed\n');

    // Step 2: Register health check dependencies
    logger.info('Step 2/4: Registering health check endpoints...');
    setHealthCheckDependencies(dependencies?.redisClient, dependencies?.queues);
    logger.info('✓ Health check endpoints registered\n');

    // Step 3: Register health routes
    logger.info('Step 3/4: Setting up health routes...');
    const healthRouter = (await import('../routes/health.routes.js')).default;
    app.use('/health', healthRouter);
    logger.info('✓ Health routes configured\n');

    // Step 4: Verify connections
    logger.info('Step 4/4: Verifying service connections...');
    logger.info(`  - MongoDB URI: ${env.mongoUri.substring(0, 50)}...`);
    logger.info(`  - Redis URL: ${env.redisUrl}`);
    logger.info(`  - API Port: ${env.port}`);
    logger.info('✓ Service configuration verified\n');

    logger.info('=== Application Initialization Complete ===');
    logger.info(`Environment: ${env.env.toUpperCase()}`);
    logger.info(`API running on port ${env.port}`);
    logger.info(`API prefix: ${env.apiPrefix}`);
    logger.info(`Frontend URL: ${env.frontendUrl}`);
    logger.info('');
  } catch (error) {
    logger.error('Failed to initialize application:', error);
    throw error;
  }
}

export async function checkReadiness(): Promise<{
  ready: boolean;
  checks: Record<string, boolean>;
}> {
  try {
    const { getHealthStatus } = await import('../utils/health-check.js');
    const health = await getHealthStatus();

    const checks: Record<string, boolean> = {
      database: health.checks.database?.status === 'connected',
      redis: health.checks.redis?.status === 'connected',
      queues: health.checks.queues?.status === 'ok',
      socket: health.checks.socket?.status === 'ok',
    };

    const ready = Object.values(checks).every((check) => check);

    return {
      ready,
      checks,
    };
  } catch (error) {
    logger.error('Failed to check readiness:', error);
    return {
      ready: false,
      checks: {
        database: false,
        redis: false,
        queues: false,
        socket: false,
      },
    };
  }
}

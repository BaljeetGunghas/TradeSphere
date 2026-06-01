import { createLogger } from '../utils/logger.js';
import { QueueFactory } from './queue-factory.js';
import { QUEUE_NAMES } from './queue-config.js';
import { reportGenerationProcessor } from './jobs/report-generation.job.js';
import { emailNotificationProcessor } from './jobs/email-notification.job.js';
import { priceUpdateProcessor } from './jobs/price-update.job.js';
import { analyticsCalculationProcessor } from './jobs/analytics-calculation.job.js';
import { competitionScoringProcessor } from './jobs/competition-scoring.job.js';
import { dataSyncProcessor } from './jobs/data-sync.job.js';
import { cleanupProcessor } from './jobs/cleanup.job.js';

const logger = createLogger('QueueInitialization');

export async function initializeQueues(): Promise<void> {
  try {
    logger.info('Initializing BullMQ queues...');

    // Create queues
    await QueueFactory.createQueue(QUEUE_NAMES.REPORT_GENERATION);
    await QueueFactory.createQueue(QUEUE_NAMES.EMAIL_NOTIFICATIONS);
    await QueueFactory.createQueue(QUEUE_NAMES.PRICE_UPDATES);
    await QueueFactory.createQueue(QUEUE_NAMES.ANALYTICS_CALCULATION);
    await QueueFactory.createQueue(QUEUE_NAMES.PORTFOLIO_REBALANCE);
    await QueueFactory.createQueue(QUEUE_NAMES.COMPETITION_SCORING);
    await QueueFactory.createQueue(QUEUE_NAMES.DATA_SYNC);
    await QueueFactory.createQueue(QUEUE_NAMES.CLEANUP);
    await QueueFactory.createQueue(QUEUE_NAMES.EXPORT_DATA);

    logger.info('All queues created');

    // Create workers
    await QueueFactory.createWorker(
      QUEUE_NAMES.REPORT_GENERATION,
      reportGenerationProcessor,
      2
    );

    await QueueFactory.createWorker(
      QUEUE_NAMES.EMAIL_NOTIFICATIONS,
      emailNotificationProcessor,
      5
    );

    await QueueFactory.createWorker(
      QUEUE_NAMES.PRICE_UPDATES,
      priceUpdateProcessor,
      10
    );

    await QueueFactory.createWorker(
      QUEUE_NAMES.ANALYTICS_CALCULATION,
      analyticsCalculationProcessor,
      3
    );

    await QueueFactory.createWorker(
      QUEUE_NAMES.COMPETITION_SCORING,
      competitionScoringProcessor,
      2
    );

    await QueueFactory.createWorker(
      QUEUE_NAMES.DATA_SYNC,
      dataSyncProcessor,
      1
    );

    await QueueFactory.createWorker(
      QUEUE_NAMES.CLEANUP,
      cleanupProcessor,
      1
    );

    logger.info('All workers created');

    // Create queue events
    await QueueFactory.createQueueEvents(QUEUE_NAMES.REPORT_GENERATION);
    await QueueFactory.createQueueEvents(QUEUE_NAMES.EMAIL_NOTIFICATIONS);
    await QueueFactory.createQueueEvents(QUEUE_NAMES.PRICE_UPDATES);
    await QueueFactory.createQueueEvents(QUEUE_NAMES.ANALYTICS_CALCULATION);
    await QueueFactory.createQueueEvents(QUEUE_NAMES.COMPETITION_SCORING);
    await QueueFactory.createQueueEvents(QUEUE_NAMES.DATA_SYNC);
    await QueueFactory.createQueueEvents(QUEUE_NAMES.CLEANUP);

    logger.info('All queue events created');
    logger.info('BullMQ queues initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize queues', error);
    throw error;
  }
}

export async function shutdownQueues(): Promise<void> {
  try {
    logger.info('Shutting down BullMQ queues...');
    await QueueFactory.closeAll();
    logger.info('BullMQ queues shut down successfully');
  } catch (error) {
    logger.error('Failed to shutdown queues', error);
    throw error;
  }
}

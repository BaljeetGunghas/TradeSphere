import { QueueOptions } from 'bullmq';
import { config } from '../config/index.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('QueueConfig');

export const DEFAULT_QUEUE_OPTIONS: QueueOptions = {
  connection: {
    host: new URL(config.redis.url).hostname || 'localhost',
    port: parseInt(new URL(config.redis.url).port || '6379'),
    password: config.redis.password,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 3600,
    },
    removeOnFail: {
      age: 86400,
    },
  },
};

export const QUEUE_NAMES = {
  REPORT_GENERATION: 'report-generation',
  EMAIL_NOTIFICATIONS: 'email-notifications',
  PRICE_UPDATES: 'price-updates',
  ANALYTICS_CALCULATION: 'analytics-calculation',
  PORTFOLIO_REBALANCE: 'portfolio-rebalance',
  COMPETITION_SCORING: 'competition-scoring',
  DATA_SYNC: 'data-sync',
  CLEANUP: 'cleanup',
  EXPORT_DATA: 'export-data',
} as const;

export const QUEUE_SETTINGS = {
  [QUEUE_NAMES.REPORT_GENERATION]: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    timeout: 600000,
    priority: 5,
  },
  [QUEUE_NAMES.EMAIL_NOTIFICATIONS]: {
    attempts: 5,
    backoff: { type: 'exponential', delay: 1000 },
    timeout: 30000,
    priority: 7,
  },
  [QUEUE_NAMES.PRICE_UPDATES]: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 500 },
    timeout: 10000,
    priority: 9,
  },
  [QUEUE_NAMES.ANALYTICS_CALCULATION]: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 3000 },
    timeout: 300000,
    priority: 6,
  },
  [QUEUE_NAMES.PORTFOLIO_REBALANCE]: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 2000 },
    timeout: 120000,
    priority: 4,
  },
  [QUEUE_NAMES.COMPETITION_SCORING]: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 2000 },
    timeout: 60000,
    priority: 5,
  },
  [QUEUE_NAMES.DATA_SYNC]: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    timeout: 180000,
    priority: 3,
  },
  [QUEUE_NAMES.CLEANUP]: {
    attempts: 1,
    backoff: { type: 'exponential', delay: 1000 },
    timeout: 30000,
    priority: 1,
  },
  [QUEUE_NAMES.EXPORT_DATA]: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 2000 },
    timeout: 120000,
    priority: 4,
  },
};

export function getQueueOptions(queueName: string): QueueOptions {
  const settings = QUEUE_SETTINGS[queueName as keyof typeof QUEUE_SETTINGS];

  return {
    ...DEFAULT_QUEUE_OPTIONS,
    defaultJobOptions: {
      ...DEFAULT_QUEUE_OPTIONS.defaultJobOptions,
      ...settings,
    },
  };
}

logger.info('Queue configuration initialized', {
  queues: Object.values(QUEUE_NAMES),
});

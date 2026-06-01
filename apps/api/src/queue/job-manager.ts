import { Queue, Job } from 'bullmq';
import { createLogger } from '../utils/logger.js';
import { QueueFactory } from './queue-factory.js';
import { QUEUE_NAMES } from './queue-config.js';
import { ReportGenerationData } from './jobs/report-generation.job.js';
import { EmailNotificationData } from './jobs/email-notification.job.js';
import { PriceUpdateData } from './jobs/price-update.job.js';
import { AnalyticsCalculationData } from './jobs/analytics-calculation.job.js';
import { CompetitionScoringData } from './jobs/competition-scoring.job.js';
import { DataSyncData } from './jobs/data-sync.job.js';
import { CleanupData } from './jobs/cleanup.job.js';

const logger = createLogger('JobManager');

export class JobManager {
  static async addReportGenerationJob(data: ReportGenerationData): Promise<Job> {
    try {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.REPORT_GENERATION);
      const job = await queue.add(`report-${data.reportId}`, data, {
        jobId: data.jobId,
        priority: 5,
      });

      logger.info(`Report generation job added: ${data.jobId}`, {
        reportId: data.reportId,
        jobId: job.id,
      });

      return job;
    } catch (error) {
      logger.error('Failed to add report generation job', error);
      throw error;
    }
  }

  static async addEmailNotificationJob(data: EmailNotificationData): Promise<Job> {
    try {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.EMAIL_NOTIFICATIONS);
      const job = await queue.add(`email-${data.notificationId}`, data, {
        jobId: data.notificationId,
        priority: data.priority === 'HIGH' ? 9 : data.priority === 'LOW' ? 1 : 5,
      });

      logger.info(`Email notification job added: ${data.notificationId}`, {
        recipient: data.recipientEmail,
        jobId: job.id,
      });

      return job;
    } catch (error) {
      logger.error('Failed to add email notification job', error);
      throw error;
    }
  }

  static async addPriceUpdateJob(data: PriceUpdateData): Promise<Job> {
    try {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.PRICE_UPDATES);
      const job = await queue.add(
        `price-${data.exchange}-${data.symbol}-${Date.now()}`,
        data,
        {
          priority: 9,
        }
      );

      logger.debug(`Price update job added: ${data.symbol}`, {
        price: data.price,
        jobId: job.id,
      });

      return job;
    } catch (error) {
      logger.error('Failed to add price update job', error);
      throw error;
    }
  }

  static async addAnalyticsCalculationJob(data: AnalyticsCalculationData): Promise<Job> {
    try {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.ANALYTICS_CALCULATION);
      const job = await queue.add(`analytics-${data.portfolioId}-${data.period}`, data, {
        priority: 6,
      });

      logger.info(`Analytics calculation job added: ${data.portfolioId}`, {
        period: data.period,
        jobId: job.id,
      });

      return job;
    } catch (error) {
      logger.error('Failed to add analytics calculation job', error);
      throw error;
    }
  }

  static async addCompetitionScoringJob(data: CompetitionScoringData): Promise<Job> {
    try {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.COMPETITION_SCORING);
      const job = await queue.add(`competition-${data.competitionId}-${data.period}`, data, {
        priority: 5,
      });

      logger.info(`Competition scoring job added: ${data.competitionId}`, {
        period: data.period,
        jobId: job.id,
      });

      return job;
    } catch (error) {
      logger.error('Failed to add competition scoring job', error);
      throw error;
    }
  }

  static async addDataSyncJob(data: DataSyncData): Promise<Job> {
    try {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.DATA_SYNC);
      const job = await queue.add(`sync-${data.source}-${Date.now()}`, data, {
        priority: 3,
      });

      logger.info(`Data sync job added: ${data.source}`, {
        jobId: job.id,
      });

      return job;
    } catch (error) {
      logger.error('Failed to add data sync job', error);
      throw error;
    }
  }

  static async addCleanupJob(data: CleanupData): Promise<Job> {
    try {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.CLEANUP);
      const job = await queue.add(`cleanup-${data.type}-${Date.now()}`, data, {
        priority: 1,
        repeat: {
          pattern: '0 2 * * *',
        },
      });

      logger.info(`Cleanup job added: ${data.type}`, {
        jobId: job.id,
      });

      return job;
    } catch (error) {
      logger.error('Failed to add cleanup job', error);
      throw error;
    }
  }

  static async getJob(queueName: string, jobId: string): Promise<Job | undefined> {
    try {
      const queue = await QueueFactory.getQueue(queueName);
      return await queue.getJob(jobId);
    } catch (error) {
      logger.error('Failed to get job', error);
      throw error;
    }
  }

  static async getJobStatus(queueName: string, jobId: string): Promise<any> {
    try {
      const job = await this.getJob(queueName, jobId);
      if (!job) {
        return null;
      }

      const state = await job.getState();
      const progress = job.progress();

      return {
        jobId: job.id,
        state,
        progress,
        status: job.data.status || state,
        returnValue: job.returnvalue,
        failedReason: job.failedReason,
        attemptsMade: job.attemptsMade,
      };
    } catch (error) {
      logger.error('Failed to get job status', error);
      throw error;
    }
  }

  static async retryJob(queueName: string, jobId: string): Promise<boolean> {
    try {
      const job = await this.getJob(queueName, jobId);
      if (!job) {
        throw new Error('Job not found');
      }

      await job.retry();
      logger.info(`Job retried: ${jobId}`, { queueName });
      return true;
    } catch (error) {
      logger.error('Failed to retry job', error);
      throw error;
    }
  }

  static async removeJob(queueName: string, jobId: string): Promise<boolean> {
    try {
      const job = await this.getJob(queueName, jobId);
      if (!job) {
        throw new Error('Job not found');
      }

      await job.remove();
      logger.info(`Job removed: ${jobId}`, { queueName });
      return true;
    } catch (error) {
      logger.error('Failed to remove job', error);
      throw error;
    }
  }

  static async getQueueStats(queueName: string): Promise<any> {
    try {
      const queue = await QueueFactory.getQueue(queueName);

      const counts = await queue.getJobCounts();

      return {
        queueName,
        ...counts,
      };
    } catch (error) {
      logger.error('Failed to get queue stats', error);
      throw error;
    }
  }

  static async getAllQueueStats(): Promise<any> {
    try {
      const stats = [];

      for (const queueName of Object.values(QUEUE_NAMES)) {
        const queueStats = await this.getQueueStats(queueName);
        stats.push(queueStats);
      }

      return stats;
    } catch (error) {
      logger.error('Failed to get all queue stats', error);
      throw error;
    }
  }

  static async pauseQueue(queueName: string): Promise<void> {
    try {
      const queue = await QueueFactory.getQueue(queueName);
      await queue.pause();
      logger.info(`Queue paused: ${queueName}`);
    } catch (error) {
      logger.error('Failed to pause queue', error);
      throw error;
    }
  }

  static async resumeQueue(queueName: string): Promise<void> {
    try {
      const queue = await QueueFactory.getQueue(queueName);
      await queue.resume();
      logger.info(`Queue resumed: ${queueName}`);
    } catch (error) {
      logger.error('Failed to resume queue', error);
      throw error;
    }
  }

  static async clearQueue(queueName: string): Promise<void> {
    try {
      const queue = await QueueFactory.getQueue(queueName);
      await queue.clean(0);
      logger.info(`Queue cleared: ${queueName}`);
    } catch (error) {
      logger.error('Failed to clear queue', error);
      throw error;
    }
  }
}

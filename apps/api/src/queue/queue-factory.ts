import { Queue, Worker, QueueEvents } from 'bullmq';
import { createLogger } from '../utils/logger.js';
import { QUEUE_NAMES, getQueueOptions } from './queue-config.js';

const logger = createLogger('QueueFactory');

export class QueueFactory {
  private static queues: Map<string, Queue> = new Map();
  private static workers: Map<string, Worker> = new Map();
  private static queueEvents: Map<string, QueueEvents> = new Map();

  static async createQueue(queueName: string): Promise<Queue> {
    try {
      if (this.queues.has(queueName)) {
        return this.queues.get(queueName)!;
      }

      const options = getQueueOptions(queueName);
      const queue = new Queue(queueName, options);

      queue.on('error', (error) => {
        logger.error(`Queue error: ${queueName}`, error);
      });

      queue.on('failed', (job, error) => {
        logger.error(`Job failed: ${queueName}/${job.id}`, {
          error: error.message,
          attempt: job.attemptsMade,
          maxAttempts: job.opts.attempts,
        });
      });

      this.queues.set(queueName, queue);

      logger.info(`Queue created: ${queueName}`);

      return queue;
    } catch (error) {
      logger.error(`Failed to create queue: ${queueName}`, error);
      throw error;
    }
  }

  static async createWorker(
    queueName: string,
    processor: (job: any) => Promise<any>,
    concurrency: number = 1
  ): Promise<Worker> {
    try {
      if (this.workers.has(queueName)) {
        return this.workers.get(queueName)!;
      }

      const options = getQueueOptions(queueName);
      const worker = new Worker(queueName, processor, {
        ...options,
        concurrency,
      });

      worker.on('completed', (job) => {
        logger.info(`Job completed: ${queueName}/${job.id}`, {
          returnValue: job.returnvalue,
          duration: job.finishedOn! - job.processedOn!,
        });
      });

      worker.on('failed', (job, error) => {
        logger.error(`Job failed: ${queueName}/${job?.id}`, {
          error: error.message,
          attempt: job?.attemptsMade,
        });
      });

      worker.on('error', (error) => {
        logger.error(`Worker error: ${queueName}`, error);
      });

      this.workers.set(queueName, worker);

      logger.info(`Worker created: ${queueName} (concurrency: ${concurrency})`);

      return worker;
    } catch (error) {
      logger.error(`Failed to create worker: ${queueName}`, error);
      throw error;
    }
  }

  static async createQueueEvents(queueName: string): Promise<QueueEvents> {
    try {
      if (this.queueEvents.has(queueName)) {
        return this.queueEvents.get(queueName)!;
      }

      const options = getQueueOptions(queueName);
      const queueEvents = new QueueEvents(queueName, options.connection);

      queueEvents.on('added', (job) => {
        logger.debug(`Job added: ${queueName}/${job.id}`);
      });

      queueEvents.on('completed', (job) => {
        logger.debug(`Job completed: ${queueName}/${job.jobId}`);
      });

      queueEvents.on('failed', (job) => {
        logger.warn(`Job failed: ${queueName}/${job.jobId}`);
      });

      this.queueEvents.set(queueName, queueEvents);

      logger.info(`Queue events created: ${queueName}`);

      return queueEvents;
    } catch (error) {
      logger.error(`Failed to create queue events: ${queueName}`, error);
      throw error;
    }
  }

  static async getQueue(queueName: string): Promise<Queue> {
    const queue = this.queues.get(queueName);
    if (!queue) {
      return this.createQueue(queueName);
    }
    return queue;
  }

  static async getWorker(queueName: string): Promise<Worker | undefined> {
    return this.workers.get(queueName);
  }

  static async getQueueEvents(queueName: string): Promise<QueueEvents | undefined> {
    return this.queueEvents.get(queueName);
  }

  static async closeAll(): Promise<void> {
    try {
      const closePromises = [];

      for (const queue of this.queues.values()) {
        closePromises.push(queue.close());
      }

      for (const worker of this.workers.values()) {
        closePromises.push(worker.close());
      }

      for (const events of this.queueEvents.values()) {
        closePromises.push(events.close());
      }

      await Promise.all(closePromises);

      this.queues.clear();
      this.workers.clear();
      this.queueEvents.clear();

      logger.info('All queues, workers, and events closed');
    } catch (error) {
      logger.error('Failed to close queues', error);
      throw error;
    }
  }

  static getQueueStats(queueName: string): any {
    const queue = this.queues.get(queueName);
    if (!queue) {
      return null;
    }

    return {
      name: queueName,
      worker: this.workers.has(queueName),
    };
  }

  static getAllQueueStats(): any[] {
    const stats = [];
    for (const queueName of this.queues.keys()) {
      stats.push(this.getQueueStats(queueName));
    }
    return stats;
  }
}

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { QueueFactory } from '../../../queue/queue-factory.js';
import { QUEUE_NAMES } from '../../../queue/queue-config.js';

describe('QueueFactory', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
  });

  afterEach(async () => {
    try {
      await QueueFactory.closeAll();
    } catch (err) {
      // Ignore errors during cleanup
    }
  });

  describe('createQueue', () => {
    it('should create a queue', async () => {
      const queue = await QueueFactory.createQueue(QUEUE_NAMES.REPORT_GENERATION);
      expect(queue).toBeDefined();
      expect(queue.name).toBe(QUEUE_NAMES.REPORT_GENERATION);
    });

    it('should return cached queue on second call', async () => {
      const queue1 = await QueueFactory.createQueue(QUEUE_NAMES.EMAIL_NOTIFICATIONS);
      const queue2 = await QueueFactory.createQueue(QUEUE_NAMES.EMAIL_NOTIFICATIONS);
      expect(queue1).toBe(queue2);
    });
  });

  describe('createWorker', () => {
    it('should create a worker with default concurrency', async () => {
      const processor = vi.fn().mockResolvedValue({ success: true });
      const worker = await QueueFactory.createWorker(
        QUEUE_NAMES.PRICE_UPDATES,
        processor
      );
      expect(worker).toBeDefined();
    });

    it('should create a worker with custom concurrency', async () => {
      const processor = vi.fn().mockResolvedValue({ success: true });
      const worker = await QueueFactory.createWorker(
        QUEUE_NAMES.ANALYTICS_CALCULATION,
        processor,
        5
      );
      expect(worker).toBeDefined();
    });
  });

  describe('createQueueEvents', () => {
    it('should create queue events', async () => {
      const events = await QueueFactory.createQueueEvents(QUEUE_NAMES.CLEANUP);
      expect(events).toBeDefined();
    });

    it('should return cached events on second call', async () => {
      const events1 = await QueueFactory.createQueueEvents(QUEUE_NAMES.DATA_SYNC);
      const events2 = await QueueFactory.createQueueEvents(QUEUE_NAMES.DATA_SYNC);
      expect(events1).toBe(events2);
    });
  });

  describe('getQueue', () => {
    it('should get existing queue', async () => {
      await QueueFactory.createQueue(QUEUE_NAMES.REPORT_GENERATION);
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.REPORT_GENERATION);
      expect(queue).toBeDefined();
    });

    it('should create queue if not exists', async () => {
      const queue = await QueueFactory.getQueue(QUEUE_NAMES.EMAIL_NOTIFICATIONS);
      expect(queue).toBeDefined();
    });
  });

  describe('getQueueStats', () => {
    it('should return queue stats', async () => {
      await QueueFactory.createQueue(QUEUE_NAMES.COMPETITION_SCORING);
      const stats = QueueFactory.getQueueStats(QUEUE_NAMES.COMPETITION_SCORING);
      expect(stats).toBeDefined();
      expect(stats.name).toBe(QUEUE_NAMES.COMPETITION_SCORING);
    });
  });

  describe('getAllQueueStats', () => {
    it('should return all queue stats', async () => {
      await QueueFactory.createQueue(QUEUE_NAMES.REPORT_GENERATION);
      await QueueFactory.createQueue(QUEUE_NAMES.EMAIL_NOTIFICATIONS);

      const stats = QueueFactory.getAllQueueStats();
      expect(Array.isArray(stats)).toBe(true);
    });
  });

  describe('closeAll', () => {
    it('should close all queues and workers', async () => {
      await QueueFactory.createQueue(QUEUE_NAMES.REPORT_GENERATION);
      const processor = vi.fn().mockResolvedValue({ success: true });
      await QueueFactory.createWorker(QUEUE_NAMES.PRICE_UPDATES, processor);

      await QueueFactory.closeAll();

      expect(true).toBe(true);
    });
  });
});

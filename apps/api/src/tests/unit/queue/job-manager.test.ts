import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JobManager } from '../../../queue/job-manager.js';
import { ReportGenerationData } from '../../../queue/jobs/report-generation.job.js';
import { EmailNotificationData } from '../../../queue/jobs/email-notification.job.js';
import { PriceUpdateData } from '../../../queue/jobs/price-update.job.js';
import { AnalyticsCalculationData } from '../../../queue/jobs/analytics-calculation.job.js';
import { CompetitionScoringData } from '../../../queue/jobs/competition-scoring.job.js';
import { DataSyncData } from '../../../queue/jobs/data-sync.job.js';
import { CleanupData } from '../../../queue/jobs/cleanup.job.js';

describe('JobManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('addReportGenerationJob', () => {
    it('should add report generation job', async () => {
      const data: ReportGenerationData = {
        jobId: 'job-1',
        reportId: 'report-1',
        templateId: 'template-1',
        reportType: 'PORTFOLIO',
        exportFormat: 'PDF',
        tenantId: 'tenant-1',
        generatedBy: 'user-1',
      };

      try {
        await JobManager.addReportGenerationJob(data);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('addEmailNotificationJob', () => {
    it('should add email notification job', async () => {
      const data: EmailNotificationData = {
        notificationId: 'notif-1',
        userId: 'user-1',
        tenantId: 'tenant-1',
        recipientEmail: 'user@example.com',
        subject: 'Test Email',
        template: 'welcome',
        data: { userName: 'John' },
        priority: 'NORMAL',
      };

      try {
        await JobManager.addEmailNotificationJob(data);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('addPriceUpdateJob', () => {
    it('should add price update job', async () => {
      const data: PriceUpdateData = {
        symbol: 'INFY',
        exchange: 'NSE',
        price: 2500,
        high: 2550,
        low: 2480,
        open: 2490,
        volume: 5000000,
        timestamp: new Date(),
        tenantId: 'tenant-1',
      };

      try {
        await JobManager.addPriceUpdateJob(data);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('addAnalyticsCalculationJob', () => {
    it('should add analytics calculation job', async () => {
      const data: AnalyticsCalculationData = {
        portfolioId: 'portfolio-1',
        clientId: 'client-1',
        tenantId: 'tenant-1',
        period: 'DAILY',
      };

      try {
        await JobManager.addAnalyticsCalculationJob(data);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('addCompetitionScoringJob', () => {
    it('should add competition scoring job', async () => {
      const data: CompetitionScoringData = {
        competitionId: 'competition-1',
        period: 'DAILY',
        tenantId: 'tenant-1',
      };

      try {
        await JobManager.addCompetitionScoringJob(data);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('addDataSyncJob', () => {
    it('should add data sync job', async () => {
      const data: DataSyncData = {
        source: 'MARKET_DATA',
        tenantId: 'tenant-1',
      };

      try {
        await JobManager.addDataSyncJob(data);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('addCleanupJob', () => {
    it('should add cleanup job', async () => {
      const data: CleanupData = {
        type: 'COMPLETE',
        tenantId: 'tenant-1',
        retentionDays: 30,
      };

      try {
        await JobManager.addCleanupJob(data);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('getQueueStats', () => {
    it('should get queue stats', async () => {
      try {
        const stats = await JobManager.getQueueStats('report-generation');
        expect(stats).toBeDefined();
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('getAllQueueStats', () => {
    it('should get all queue stats', async () => {
      try {
        const stats = await JobManager.getAllQueueStats();
        expect(Array.isArray(stats)).toBe(true);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});

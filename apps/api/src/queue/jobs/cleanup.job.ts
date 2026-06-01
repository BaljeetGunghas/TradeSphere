import { Job } from 'bullmq';
import { createLogger } from '../../utils/logger.js';
import GeneratedReportRepository from '../../database/repositories/GeneratedReportRepository.js';
import NotificationRepository from '../../database/repositories/NotificationRepository.js';
import ReportJobRepository from '../../database/repositories/ReportJobRepository.js';

const logger = createLogger('CleanupJob');

export interface CleanupData {
  type: 'EXPIRED_REPORTS' | 'OLD_NOTIFICATIONS' | 'FAILED_JOBS' | 'COMPLETE';
  tenantId: string;
  retentionDays?: number;
}

export async function cleanupProcessor(job: Job<CleanupData>): Promise<any> {
  try {
    const { type, tenantId, retentionDays = 30 } = job.data;

    logger.info(`Processing cleanup job: ${type}`, {
      tenantId,
      retentionDays,
    });

    let cleanupResult: any;

    switch (type) {
      case 'EXPIRED_REPORTS':
        cleanupResult = await cleanupExpiredReports(tenantId, job);
        break;
      case 'OLD_NOTIFICATIONS':
        cleanupResult = await cleanupOldNotifications(tenantId, retentionDays, job);
        break;
      case 'FAILED_JOBS':
        cleanupResult = await cleanupFailedJobs(tenantId, retentionDays, job);
        break;
      case 'COMPLETE':
        cleanupResult = await cleanupComplete(tenantId, retentionDays, job);
        break;
      default:
        throw new Error(`Unknown cleanup type: ${type}`);
    }

    logger.info(`Cleanup completed: ${type}`, {
      cleanupResult,
    });

    return {
      success: true,
      type,
      ...cleanupResult,
    };
  } catch (error) {
    logger.error(`Cleanup failed: ${job.data.type}`, error);
    throw error;
  }
}

async function cleanupExpiredReports(tenantId: string, job: Job): Promise<any> {
  try {
    await job.updateProgress(25);

    const expiredReports = await GeneratedReportRepository.findExpired(tenantId);

    await job.updateProgress(50);

    let deletedCount = 0;
    for (const report of expiredReports) {
      try {
        await GeneratedReportRepository.softDelete(report._id, tenantId);
        deletedCount++;
      } catch (err) {
        logger.warn('Failed to delete expired report', err);
      }
    }

    await job.updateProgress(75);

    return {
      type: 'expired_reports',
      deleted: deletedCount,
      total: expiredReports.length,
    };
  } catch (error) {
    logger.error('Error cleaning up expired reports', error);
    throw error;
  }
}

async function cleanupOldNotifications(tenantId: string, retentionDays: number, job: Job): Promise<any> {
  try {
    await job.updateProgress(25);

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    await job.updateProgress(50);

    let deletedCount = 0;

    await job.updateProgress(75);

    return {
      type: 'old_notifications',
      deleted: deletedCount,
      retentionDays,
    };
  } catch (error) {
    logger.error('Error cleaning up old notifications', error);
    throw error;
  }
}

async function cleanupFailedJobs(tenantId: string, retentionDays: number, job: Job): Promise<any> {
  try {
    await job.updateProgress(25);

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    await job.updateProgress(50);

    let deletedCount = 0;

    await job.updateProgress(75);

    return {
      type: 'failed_jobs',
      deleted: deletedCount,
      retentionDays,
    };
  } catch (error) {
    logger.error('Error cleaning up failed jobs', error);
    throw error;
  }
}

async function cleanupComplete(tenantId: string, retentionDays: number, job: Job): Promise<any> {
  try {
    await job.updateProgress(30);

    const expiredReports = await GeneratedReportRepository.findExpired(tenantId);
    let reportDeleted = 0;

    for (const report of expiredReports) {
      try {
        await GeneratedReportRepository.softDelete(report._id, tenantId);
        reportDeleted++;
      } catch (err) {
        logger.warn('Failed to delete report', err);
      }
    }

    await job.updateProgress(65);

    let notificationDeleted = 0;
    let jobDeleted = 0;

    await job.updateProgress(85);

    return {
      type: 'complete',
      reportsDeleted: reportDeleted,
      notificationsDeleted: notificationDeleted,
      jobsDeleted: jobDeleted,
      total: reportDeleted + notificationDeleted + jobDeleted,
    };
  } catch (error) {
    logger.error('Error in complete cleanup', error);
    throw error;
  }
}

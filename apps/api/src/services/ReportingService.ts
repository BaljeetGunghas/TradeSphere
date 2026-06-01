import ReportTemplateRepository from '../database/repositories/ReportTemplateRepository.js';
import GeneratedReportRepository from '../database/repositories/GeneratedReportRepository.js';
import ReportJobRepository from '../database/repositories/ReportJobRepository.js';
import ReportScheduleRepository from '../database/repositories/ReportScheduleRepository.js';
import PortfolioRepository from '../database/repositories/PortfolioRepository.js';
import HoldingsRepository from '../database/repositories/HoldingsRepository.js';
import { createLogger } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';
import { Queue } from 'bullmq';

const logger = createLogger('ReportingService');

export default class ReportingService {
  private reportQueue: Queue;

  constructor(reportQueue: Queue) {
    this.reportQueue = reportQueue;
  }

  // Report Template Management
  async createTemplate(
    name: string,
    slug: string,
    reportType: string,
    exportFormats: string[],
    sections: any[],
    tenantId: string,
    createdBy: string,
    description?: string,
    filters?: any[],
    parameters?: Record<string, any>
  ) {
    try {
      const existingTemplate = await ReportTemplateRepository.findBySlug(slug, tenantId);
      if (existingTemplate) {
        throw new Error('Template with this slug already exists');
      }

      const template = await ReportTemplateRepository.create({
        name,
        slug,
        description,
        reportType,
        exportFormats,
        sections,
        filters,
        parameters,
        createdBy,
        tenantId,
      });

      logger.info(`Report template created: ${template._id}`);
      return template;
    } catch (error) {
      logger.error('Failed to create template', error);
      throw error;
    }
  }

  async getTemplate(templateId: string, tenantId: string) {
    try {
      return await ReportTemplateRepository.findById(templateId, tenantId);
    } catch (error) {
      logger.error('Failed to get template', error);
      throw error;
    }
  }

  async listTemplates(
    tenantId: string,
    reportType?: string,
    page: number = 1,
    limit: number = 50
  ) {
    try {
      if (reportType) {
        return await ReportTemplateRepository.findByType(reportType, tenantId, page, limit);
      }
      return await ReportTemplateRepository.findActive(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list templates', error);
      throw error;
    }
  }

  async updateTemplate(
    templateId: string,
    tenantId: string,
    updates: Record<string, any>
  ) {
    try {
      const template = await ReportTemplateRepository.findById(templateId, tenantId);
      if (!template) {
        throw new Error('Template not found');
      }

      return await ReportTemplateRepository.update(templateId, tenantId, {
        ...updates,
        version: (template.version || 1) + 1,
      });
    } catch (error) {
      logger.error('Failed to update template', error);
      throw error;
    }
  }

  async deleteTemplate(templateId: string, tenantId: string) {
    try {
      return await ReportTemplateRepository.softDelete(templateId, tenantId);
    } catch (error) {
      logger.error('Failed to delete template', error);
      throw error;
    }
  }

  // Generate Report On Demand
  async generateReport(
    templateId: string,
    tenantId: string,
    generatedBy: string,
    exportFormat: string,
    filters?: Record<string, any>,
    generatedFor?: string
  ) {
    try {
      const template = await ReportTemplateRepository.findById(templateId, tenantId);
      if (!template) {
        throw new Error('Template not found');
      }

      if (!template.exportFormats.includes(exportFormat)) {
        throw new Error(`Export format ${exportFormat} not supported by template`);
      }

      const jobId = uuidv4();
      const reportId = uuidv4();

      await ReportJobRepository.create({
        _id: jobId,
        templateId,
        reportId,
        jobType: 'ON_DEMAND',
        reportType: template.reportType,
        priority: 'NORMAL',
        status: 'PENDING',
        createdBy: generatedBy,
        initiatedBy: generatedBy,
        exportFormat,
        filters,
        tenantId,
        maxRetries: 3,
        retryCount: 0,
      });

      const report = await GeneratedReportRepository.create({
        _id: reportId,
        templateId,
        templateName: template.name,
        reportType: template.reportType,
        generatedBy,
        generatedFor,
        title: `${template.name} - ${new Date().toISOString()}`,
        status: 'GENERATING',
        exportFormat,
        fileSize: 0,
        filters,
        generatedAt: new Date(),
        downloadCount: 0,
        version: 1,
        tenantId,
      });

      await this.reportQueue.add('generate', {
        jobId,
        reportId,
        templateId,
        exportFormat,
        reportType: template.reportType,
        filters,
        tenantId,
      });

      await ReportTemplateRepository.incrementUsage(templateId, tenantId);

      logger.info(`Report generation started: ${reportId}`);
      return report;
    } catch (error) {
      logger.error('Failed to generate report', error);
      throw error;
    }
  }

  async getGeneratedReport(reportId: string, tenantId: string) {
    try {
      return await GeneratedReportRepository.findById(reportId, tenantId);
    } catch (error) {
      logger.error('Failed to get generated report', error);
      throw error;
    }
  }

  async listGeneratedReports(
    tenantId: string,
    generatedBy?: string,
    reportType?: string,
    status?: string,
    page: number = 1,
    limit: number = 50
  ) {
    try {
      if (generatedBy) {
        return await GeneratedReportRepository.findByGeneratedBy(generatedBy, tenantId, page, limit);
      }
      if (reportType) {
        return await GeneratedReportRepository.findByType(reportType, tenantId, page, limit);
      }
      if (status) {
        return await GeneratedReportRepository.findByStatus(status, tenantId, page, limit);
      }

      const skip = (page - 1) * limit;
      const data = await GeneratedReportRepository.findByStatus('COMPLETED', tenantId, page, limit);
      return data;
    } catch (error) {
      logger.error('Failed to list generated reports', error);
      throw error;
    }
  }

  async downloadReport(reportId: string, tenantId: string, userId: string) {
    try {
      const report = await GeneratedReportRepository.findById(reportId, tenantId);
      if (!report) {
        throw new Error('Report not found');
      }

      if (report.status !== 'COMPLETED') {
        throw new Error('Report is not ready for download');
      }

      await GeneratedReportRepository.incrementDownloadCount(reportId, tenantId);

      return {
        storageUrl: report.storageUrl,
        fileName: `${report.templateName}-${report.generatedAt}.${this.getExtension(report.exportFormat)}`,
        fileSize: report.fileSize,
      };
    } catch (error) {
      logger.error('Failed to download report', error);
      throw error;
    }
  }

  async shareReport(reportId: string, tenantId: string, userId: string) {
    try {
      const report = await GeneratedReportRepository.findById(reportId, tenantId);
      if (!report) {
        throw new Error('Report not found');
      }

      return await GeneratedReportRepository.addShare(reportId, userId, tenantId);
    } catch (error) {
      logger.error('Failed to share report', error);
      throw error;
    }
  }

  async deleteGeneratedReport(reportId: string, tenantId: string) {
    try {
      return await GeneratedReportRepository.softDelete(reportId, tenantId);
    } catch (error) {
      logger.error('Failed to delete generated report', error);
      throw error;
    }
  }

  // Report Scheduling
  async createSchedule(
    templateId: string,
    name: string,
    frequency: string,
    exportFormat: string,
    recipients: string[],
    tenantId: string,
    createdBy: string,
    description?: string,
    cronExpression?: string,
    deliveryMethod?: string,
    emailSubject?: string,
    emailBody?: string,
    filters?: Record<string, any>,
    scheduledFor?: string
  ) {
    try {
      const template = await ReportTemplateRepository.findById(templateId, tenantId);
      if (!template) {
        throw new Error('Template not found');
      }

      const nextRun = this.calculateNextRun(frequency, cronExpression);

      const schedule = await ReportScheduleRepository.create({
        templateId,
        templateName: template.name,
        createdBy,
        scheduledFor,
        name,
        description,
        frequency,
        cronExpression,
        exportFormat,
        recipients,
        deliveryMethod: deliveryMethod || 'EMAIL',
        emailSubject,
        emailBody,
        filters,
        isActive: true,
        nextRun,
        failureCount: 0,
        successCount: 0,
        tenantId,
      });

      logger.info(`Report schedule created: ${schedule._id}`);
      return schedule;
    } catch (error) {
      logger.error('Failed to create schedule', error);
      throw error;
    }
  }

  async getSchedule(scheduleId: string, tenantId: string) {
    try {
      return await ReportScheduleRepository.findById(scheduleId, tenantId);
    } catch (error) {
      logger.error('Failed to get schedule', error);
      throw error;
    }
  }

  async listSchedules(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ) {
    try {
      return await ReportScheduleRepository.findActive(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list schedules', error);
      throw error;
    }
  }

  async updateSchedule(
    scheduleId: string,
    tenantId: string,
    updates: Record<string, any>
  ) {
    try {
      const schedule = await ReportScheduleRepository.findById(scheduleId, tenantId);
      if (!schedule) {
        throw new Error('Schedule not found');
      }

      if (updates.frequency) {
        updates.nextRun = this.calculateNextRun(updates.frequency, updates.cronExpression);
      }

      return await ReportScheduleRepository.update(scheduleId, tenantId, updates);
    } catch (error) {
      logger.error('Failed to update schedule', error);
      throw error;
    }
  }

  async toggleSchedule(scheduleId: string, tenantId: string, isActive: boolean) {
    try {
      return await ReportScheduleRepository.toggleActive(scheduleId, tenantId, isActive);
    } catch (error) {
      logger.error('Failed to toggle schedule', error);
      throw error;
    }
  }

  async deleteSchedule(scheduleId: string, tenantId: string) {
    try {
      return await ReportScheduleRepository.softDelete(scheduleId, tenantId);
    } catch (error) {
      logger.error('Failed to delete schedule', error);
      throw error;
    }
  }

  // Execute Scheduled Reports
  async executePendingSchedules(tenantId: string) {
    try {
      const dueSchedules = await ReportScheduleRepository.findDueForExecution(tenantId);

      for (const schedule of dueSchedules) {
        await this.executeScheduledReport(schedule, tenantId);
      }

      return { executedCount: dueSchedules.length };
    } catch (error) {
      logger.error('Failed to execute pending schedules', error);
      throw error;
    }
  }

  private async executeScheduledReport(schedule: any, tenantId: string) {
    try {
      const template = await ReportTemplateRepository.findById(schedule.templateId, tenantId);
      if (!template) {
        throw new Error('Template not found');
      }

      const jobId = uuidv4();
      const reportId = uuidv4();

      await ReportJobRepository.create({
        _id: jobId,
        scheduleId: schedule._id,
        templateId: schedule.templateId,
        reportId,
        jobType: 'SCHEDULED',
        reportType: template.reportType,
        priority: 'NORMAL',
        status: 'PENDING',
        createdBy: schedule.createdBy,
        exportFormat: schedule.exportFormat,
        filters: schedule.filters,
        tenantId,
        maxRetries: 3,
        retryCount: 0,
      });

      await GeneratedReportRepository.create({
        _id: reportId,
        templateId: schedule.templateId,
        templateName: schedule.templateName,
        reportType: template.reportType,
        generatedBy: schedule.createdBy,
        generatedFor: schedule.scheduledFor,
        title: `${schedule.name} - ${new Date().toISOString()}`,
        status: 'GENERATING',
        exportFormat: schedule.exportFormat,
        fileSize: 0,
        filters: schedule.filters,
        generatedAt: new Date(),
        downloadCount: 0,
        version: 1,
        tenantId,
      });

      await this.reportQueue.add('generate', {
        jobId,
        reportId,
        templateId: schedule.templateId,
        exportFormat: schedule.exportFormat,
        reportType: template.reportType,
        filters: schedule.filters,
        tenantId,
        scheduleId: schedule._id,
        recipients: schedule.recipients,
        deliveryMethod: schedule.deliveryMethod,
      });

      const nextRun = this.calculateNextRun(schedule.frequency, schedule.cronExpression);
      await ReportScheduleRepository.update(schedule._id, tenantId, { nextRun });
    } catch (error) {
      logger.error('Failed to execute scheduled report', error);
      throw error;
    }
  }

  // Report Generation Helpers
  async getPortfolioReport(portfolioId: string, tenantId: string) {
    try {
      return await PortfolioRepository.findById(portfolioId, tenantId);
    } catch (error) {
      logger.error('Failed to get portfolio report data', error);
      throw error;
    }
  }

  async getHoldingsReport(portfolioId: string, tenantId: string, page: number = 1, limit: number = 100) {
    try {
      const holdings = await HoldingsRepository.findByPortfolio(portfolioId, tenantId, page, limit);
      return holdings;
    } catch (error) {
      logger.error('Failed to get holdings report data', error);
      throw error;
    }
  }

  // Job Management
  async getJob(jobId: string, tenantId: string) {
    try {
      return await ReportJobRepository.findById(jobId, tenantId);
    } catch (error) {
      logger.error('Failed to get job', error);
      throw error;
    }
  }

  async listJobs(tenantId: string, status?: string, page: number = 1, limit: number = 50) {
    try {
      if (status) {
        return await ReportJobRepository.findByStatus(status, tenantId, page, limit);
      }
      return await ReportJobRepository.findByStatus('PENDING', tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list jobs', error);
      throw error;
    }
  }

  async retryJob(jobId: string, tenantId: string) {
    try {
      const job = await ReportJobRepository.findById(jobId, tenantId);
      if (!job) {
        throw new Error('Job not found');
      }

      if (job.retryCount >= job.maxRetries) {
        throw new Error('Maximum retries exceeded');
      }

      await ReportJobRepository.incrementRetry(jobId, tenantId);
      await ReportJobRepository.updateStatus(jobId, tenantId, 'PENDING');

      await this.reportQueue.add('generate', {
        jobId,
        reportId: job.reportId,
        templateId: job.templateId,
        exportFormat: job.exportFormat,
        reportType: job.reportType,
        filters: job.filters,
        tenantId,
      });

      return { retried: true };
    } catch (error) {
      logger.error('Failed to retry job', error);
      throw error;
    }
  }

  // Utility Methods
  private calculateNextRun(frequency: string, cronExpression?: string): Date {
    const now = new Date();

    switch (frequency) {
      case 'DAILY':
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        return tomorrow;

      case 'WEEKLY':
        const nextWeek = new Date(now);
        nextWeek.setDate(nextWeek.getDate() + 7);
        nextWeek.setHours(0, 0, 0, 0);
        return nextWeek;

      case 'MONTHLY':
        const nextMonth = new Date(now);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        nextMonth.setDate(1);
        nextMonth.setHours(0, 0, 0, 0);
        return nextMonth;

      case 'QUARTERLY':
        const nextQuarter = new Date(now);
        nextQuarter.setMonth(nextQuarter.getMonth() + 3);
        nextQuarter.setDate(1);
        nextQuarter.setHours(0, 0, 0, 0);
        return nextQuarter;

      case 'CUSTOM_CRON':
        return now;

      default:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }
  }

  private getExtension(format: string): string {
    const extensions: Record<string, string> = {
      PDF: 'pdf',
      CSV: 'csv',
      XLSX: 'xlsx',
      JSON: 'json',
    };
    return extensions[format] || 'pdf';
  }

  async cleanupExpiredReports(tenantId: string) {
    try {
      const expiredReports = await GeneratedReportRepository.findExpired(tenantId);
      for (const report of expiredReports) {
        await GeneratedReportRepository.softDelete(report._id, tenantId);
      }
      return { deletedCount: expiredReports.length };
    } catch (error) {
      logger.error('Failed to cleanup expired reports', error);
      throw error;
    }
  }
}

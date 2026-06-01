import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import ReportingService from '../services/ReportingService.js';
import { createLogger } from '../utils/logger.js';
import { Queue } from 'bullmq';

const logger = createLogger('ReportingController');

export default class ReportingController {
  private reportingService: ReportingService;

  constructor(reportQueue: Queue) {
    this.reportingService = new ReportingService(reportQueue);
  }

  // Template Management
  async createTemplate(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;
      const { name, slug, reportType, exportFormats, sections, description, filters, parameters } = req.body;

      const template = await this.reportingService.createTemplate(
        name,
        slug,
        reportType,
        exportFormats,
        sections,
        tenantId,
        userId,
        description,
        filters,
        parameters
      );

      res.status(StatusCodes.CREATED).json({
        success: true,
        data: template,
      });
    } catch (error) {
      logger.error('Failed to create template', error);
      next(error);
    }
  }

  async getTemplate(req: Request, res: Response, next: NextFunction) {
    try {
      const { templateId } = req.params;
      const tenantId = req.user?.tenantId;

      const template = await this.reportingService.getTemplate(templateId, tenantId);
      if (!template) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Template not found',
        });
      }

      res.status(StatusCodes.OK).json({
        success: true,
        data: template,
      });
    } catch (error) {
      logger.error('Failed to get template', error);
      next(error);
    }
  }

  async listTemplates(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenantId;
      const { reportType, page = 1, limit = 50 } = req.query;

      const result = await this.reportingService.listTemplates(
        tenantId,
        reportType as string,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.status(StatusCodes.OK).json({
        success: true,
        ...result,
      });
    } catch (error) {
      logger.error('Failed to list templates', error);
      next(error);
    }
  }

  async updateTemplate(req: Request, res: Response, next: NextFunction) {
    try {
      const { templateId } = req.params;
      const tenantId = req.user?.tenantId;
      const updates = req.body;

      const template = await this.reportingService.updateTemplate(templateId, tenantId, updates);
      if (!template) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Template not found',
        });
      }

      res.status(StatusCodes.OK).json({
        success: true,
        data: template,
      });
    } catch (error) {
      logger.error('Failed to update template', error);
      next(error);
    }
  }

  async deleteTemplate(req: Request, res: Response, next: NextFunction) {
    try {
      const { templateId } = req.params;
      const tenantId = req.user?.tenantId;

      await this.reportingService.deleteTemplate(templateId, tenantId);

      res.status(StatusCodes.OK).json({
        success: true,
        message: 'Template deleted successfully',
      });
    } catch (error) {
      logger.error('Failed to delete template', error);
      next(error);
    }
  }

  // Report Generation
  async generateReport(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;
      const { templateId, exportFormat, filters, generatedFor } = req.body;

      const report = await this.reportingService.generateReport(
        templateId,
        tenantId,
        userId,
        exportFormat,
        filters,
        generatedFor
      );

      res.status(StatusCodes.CREATED).json({
        success: true,
        data: report,
      });
    } catch (error) {
      logger.error('Failed to generate report', error);
      next(error);
    }
  }

  async getGeneratedReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { reportId } = req.params;
      const tenantId = req.user?.tenantId;

      const report = await this.reportingService.getGeneratedReport(reportId, tenantId);
      if (!report) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Report not found',
        });
      }

      res.status(StatusCodes.OK).json({
        success: true,
        data: report,
      });
    } catch (error) {
      logger.error('Failed to get generated report', error);
      next(error);
    }
  }

  async listGeneratedReports(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenantId;
      const { generatedBy, reportType, status, page = 1, limit = 50 } = req.query;

      const result = await this.reportingService.listGeneratedReports(
        tenantId,
        generatedBy as string,
        reportType as string,
        status as string,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.status(StatusCodes.OK).json({
        success: true,
        ...result,
      });
    } catch (error) {
      logger.error('Failed to list generated reports', error);
      next(error);
    }
  }

  async downloadReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { reportId } = req.params;
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;

      const downloadInfo = await this.reportingService.downloadReport(reportId, tenantId, userId);

      res.status(StatusCodes.OK).json({
        success: true,
        data: downloadInfo,
      });
    } catch (error) {
      logger.error('Failed to download report', error);
      next(error);
    }
  }

  async shareReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { reportId } = req.params;
      const { userId } = req.body;
      const tenantId = req.user?.tenantId;

      const report = await this.reportingService.shareReport(reportId, tenantId, userId);

      res.status(StatusCodes.OK).json({
        success: true,
        data: report,
      });
    } catch (error) {
      logger.error('Failed to share report', error);
      next(error);
    }
  }

  async deleteGeneratedReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { reportId } = req.params;
      const tenantId = req.user?.tenantId;

      await this.reportingService.deleteGeneratedReport(reportId, tenantId);

      res.status(StatusCodes.OK).json({
        success: true,
        message: 'Report deleted successfully',
      });
    } catch (error) {
      logger.error('Failed to delete generated report', error);
      next(error);
    }
  }

  // Schedule Management
  async createSchedule(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenantId;
      const userId = req.user?.id;
      const {
        templateId,
        name,
        frequency,
        exportFormat,
        recipients,
        description,
        cronExpression,
        deliveryMethod,
        emailSubject,
        emailBody,
        filters,
        scheduledFor,
      } = req.body;

      const schedule = await this.reportingService.createSchedule(
        templateId,
        name,
        frequency,
        exportFormat,
        recipients,
        tenantId,
        userId,
        description,
        cronExpression,
        deliveryMethod,
        emailSubject,
        emailBody,
        filters,
        scheduledFor
      );

      res.status(StatusCodes.CREATED).json({
        success: true,
        data: schedule,
      });
    } catch (error) {
      logger.error('Failed to create schedule', error);
      next(error);
    }
  }

  async getSchedule(req: Request, res: Response, next: NextFunction) {
    try {
      const { scheduleId } = req.params;
      const tenantId = req.user?.tenantId;

      const schedule = await this.reportingService.getSchedule(scheduleId, tenantId);
      if (!schedule) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Schedule not found',
        });
      }

      res.status(StatusCodes.OK).json({
        success: true,
        data: schedule,
      });
    } catch (error) {
      logger.error('Failed to get schedule', error);
      next(error);
    }
  }

  async listSchedules(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenantId;
      const { page = 1, limit = 50 } = req.query;

      const result = await this.reportingService.listSchedules(
        tenantId,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.status(StatusCodes.OK).json({
        success: true,
        ...result,
      });
    } catch (error) {
      logger.error('Failed to list schedules', error);
      next(error);
    }
  }

  async updateSchedule(req: Request, res: Response, next: NextFunction) {
    try {
      const { scheduleId } = req.params;
      const tenantId = req.user?.tenantId;
      const updates = req.body;

      const schedule = await this.reportingService.updateSchedule(scheduleId, tenantId, updates);
      if (!schedule) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Schedule not found',
        });
      }

      res.status(StatusCodes.OK).json({
        success: true,
        data: schedule,
      });
    } catch (error) {
      logger.error('Failed to update schedule', error);
      next(error);
    }
  }

  async toggleSchedule(req: Request, res: Response, next: NextFunction) {
    try {
      const { scheduleId } = req.params;
      const { isActive } = req.body;
      const tenantId = req.user?.tenantId;

      const schedule = await this.reportingService.toggleSchedule(scheduleId, tenantId, isActive);

      res.status(StatusCodes.OK).json({
        success: true,
        data: schedule,
      });
    } catch (error) {
      logger.error('Failed to toggle schedule', error);
      next(error);
    }
  }

  async deleteSchedule(req: Request, res: Response, next: NextFunction) {
    try {
      const { scheduleId } = req.params;
      const tenantId = req.user?.tenantId;

      await this.reportingService.deleteSchedule(scheduleId, tenantId);

      res.status(StatusCodes.OK).json({
        success: true,
        message: 'Schedule deleted successfully',
      });
    } catch (error) {
      logger.error('Failed to delete schedule', error);
      next(error);
    }
  }

  // Job Management
  async getJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { jobId } = req.params;
      const tenantId = req.user?.tenantId;

      const job = await this.reportingService.getJob(jobId, tenantId);
      if (!job) {
        return res.status(StatusCodes.NOT_FOUND).json({
          success: false,
          message: 'Job not found',
        });
      }

      res.status(StatusCodes.OK).json({
        success: true,
        data: job,
      });
    } catch (error) {
      logger.error('Failed to get job', error);
      next(error);
    }
  }

  async listJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.user?.tenantId;
      const { status, page = 1, limit = 50 } = req.query;

      const result = await this.reportingService.listJobs(
        tenantId,
        status as string,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.status(StatusCodes.OK).json({
        success: true,
        ...result,
      });
    } catch (error) {
      logger.error('Failed to list jobs', error);
      next(error);
    }
  }

  async retryJob(req: Request, res: Response, next: NextFunction) {
    try {
      const { jobId } = req.params;
      const tenantId = req.user?.tenantId;

      const result = await this.reportingService.retryJob(jobId, tenantId);

      res.status(StatusCodes.OK).json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Failed to retry job', error);
      next(error);
    }
  }
}

import type { Request, Response } from 'express';
import NotificationTemplateService from '../services/notification-template.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('NotificationTemplateController');

export class NotificationTemplateController {
  private service: NotificationTemplateService;

  constructor() {
    this.service = new NotificationTemplateService();
  }

  async createTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { code, name, type, channels, content, variables, priority, tags } = req.body;
      const userId = (req as any).user?.id;

      const isValid = await this.service.validateTemplate({ code, name, type, channels, content });
      if (!isValid) throw new AppError('INVALID_TEMPLATE', 'Invalid template data', 400);

      const template = await this.service.createTemplate({
        code,
        name,
        type,
        channels,
        content,
        variables,
        priority,
        tags,
        createdBy: userId,
      });

      res.status(201).json(createSuccessResponse({ template }, 'Template created successfully'));
    } catch (error) {
      logger.error('Error creating template', error);
      const appError = error instanceof AppError ? error : new AppError('CREATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const template = await this.service.getTemplateById(id);

      res.status(200).json(createSuccessResponse({ template }, 'Template retrieved successfully'));
    } catch (error) {
      logger.error('Error getting template', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listTemplates(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const type = req.query.type as string;
      const search = req.query.search as string;
      const active = req.query.active as string;

      let result;

      if (search) {
        result = await this.service.searchTemplates(search, page, limit);
      } else if (type) {
        result = await this.service.getTemplatesByType(type, page, limit);
      } else if (active === 'true') {
        result = await this.service.listActiveTemplates(page, limit);
      } else {
        result = await this.service.listTemplates(page, limit);
      }

      res.status(200).json(createSuccessResponse(result, 'Templates retrieved successfully'));
    } catch (error) {
      logger.error('Error listing templates', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const data = req.body;
      const userId = (req as any).user?.id;

      const template = await this.service.updateTemplate(id, data, userId);

      res.status(200).json(createSuccessResponse({ template }, 'Template updated successfully'));
    } catch (error) {
      logger.error('Error updating template', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.service.deleteTemplate(id);

      res.status(200).json(createSuccessResponse({}, 'Template deleted successfully'));
    } catch (error) {
      logger.error('Error deleting template', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async activateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const template = await this.service.activateTemplate(id);

      res.status(200).json(createSuccessResponse({ template }, 'Template activated successfully'));
    } catch (error) {
      logger.error('Error activating template', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deactivateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const template = await this.service.deactivateTemplate(id);

      res.status(200).json(createSuccessResponse({ template }, 'Template deactivated successfully'));
    } catch (error) {
      logger.error('Error deactivating template', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const statistics = await this.service.getStatistics();

      res.status(200).json(createSuccessResponse({ statistics }, 'Statistics retrieved successfully'));
    } catch (error) {
      logger.error('Error getting statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default NotificationTemplateController;

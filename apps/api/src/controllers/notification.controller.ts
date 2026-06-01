import type { Request, Response } from 'express';
import NotificationService from '../services/notification.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('NotificationController');

export class NotificationController {
  private service: NotificationService;

  constructor() {
    this.service = new NotificationService();
  }

  async createNotification(req: Request, res: Response): Promise<void> {
    try {
      const { userId, type, title, message, channels, priority, data, templateId, templateVariables } = req.body;

      const notification = await this.service.createNotification({
        userId,
        type,
        title,
        message,
        channels,
        priority,
        data,
        templateId,
        templateVariables,
      });

      res.status(201).json(createSuccessResponse({ notification }, 'Notification created successfully'));
    } catch (error) {
      logger.error('Error creating notification', error);
      const appError = error instanceof AppError ? error : new AppError('CREATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getNotification(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const notification = await this.service.getNotificationById(id);

      res.status(200).json(createSuccessResponse({ notification }, 'Notification retrieved successfully'));
    } catch (error) {
      logger.error('Error getting notification', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const type = req.query.type as string;
      const status = req.query.status as string;
      const priority = req.query.priority as string;
      const search = req.query.search as string;

      let result;

      if (search) {
        result = await this.service.searchNotifications(userId, search, page, limit);
      } else if (type) {
        result = await this.service.getNotificationsByType(userId, type, page, limit);
      } else if (status) {
        result = await this.service.filterByStatus(userId, status, page, limit);
      } else if (priority) {
        result = await this.service.filterByPriority(userId, priority, page, limit);
      } else {
        result = await this.service.listNotifications(userId, page, limit);
      }

      res.status(200).json(createSuccessResponse(result, 'Notifications retrieved successfully'));
    } catch (error) {
      logger.error('Error listing notifications', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const notification = await this.service.markAsRead(id);

      res.status(200).json(createSuccessResponse({ notification }, 'Notification marked as read'));
    } catch (error) {
      logger.error('Error marking notification as read', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async markMultipleAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { ids } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
        throw new AppError('INVALID_INPUT', 'IDs array is required and must not be empty', 400);
      }

      await this.service.markMultipleAsRead(ids);

      res.status(200).json(createSuccessResponse({}, 'Notifications marked as read'));
    } catch (error) {
      logger.error('Error marking multiple notifications as read', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async markAllAsRead(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      await this.service.markAllAsRead(userId);

      res.status(200).json(createSuccessResponse({}, 'All notifications marked as read'));
    } catch (error) {
      logger.error('Error marking all notifications as read', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteNotification(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.service.deleteNotification(id);

      res.status(200).json(createSuccessResponse({}, 'Notification deleted successfully'));
    } catch (error) {
      logger.error('Error deleting notification', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getUnreadCount(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const count = await this.service.getUnreadCount(userId);

      res.status(200).json(createSuccessResponse({ count }, 'Unread count retrieved successfully'));
    } catch (error) {
      logger.error('Error getting unread count', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const statistics = await this.service.getStatistics(userId);

      res.status(200).json(createSuccessResponse({ statistics }, 'Statistics retrieved successfully'));
    } catch (error) {
      logger.error('Error getting statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getNotificationHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const limit = parseInt(req.query.limit as string) || 50;
      const history = await this.service.getNotificationHistory(userId, limit);

      res.status(200).json(createSuccessResponse({ history, count: history.length }, 'Notification history retrieved successfully'));
    } catch (error) {
      logger.error('Error getting notification history', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async exportNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const notifications = await this.service.exportNotifications(userId);

      res.status(200).json(createSuccessResponse({ notifications, count: notifications.length }, 'Notifications exported successfully'));
    } catch (error) {
      logger.error('Error exporting notifications', error);
      const appError = error instanceof AppError ? error : new AppError('EXPORT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default NotificationController;

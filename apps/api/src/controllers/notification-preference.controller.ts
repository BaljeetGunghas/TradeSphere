import type { Request, Response } from 'express';
import NotificationPreferenceService from '../services/notification-preference.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('NotificationPreferenceController');

export class NotificationPreferenceController {
  private service: NotificationPreferenceService;

  constructor() {
    this.service = new NotificationPreferenceService();
  }

  async getPreferences(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const preferences = await this.service.getPreferences(userId);

      res.status(200).json(createSuccessResponse({ preferences }, 'Preferences retrieved successfully'));
    } catch (error) {
      logger.error('Error getting preferences', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updatePreferences(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const data = req.body;

      const updated = await this.service.updatePreferences(userId, data);

      res.status(200).json(createSuccessResponse({ preferences: updated }, 'Preferences updated successfully'));
    } catch (error) {
      logger.error('Error updating preferences', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateNotificationTypes(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { notificationTypes } = req.body;

      const updated = await this.service.updateNotificationTypes(userId, notificationTypes);

      res.status(200).json(createSuccessResponse({ preferences: updated }, 'Notification types updated successfully'));
    } catch (error) {
      logger.error('Error updating notification types', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateContactInfo(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { contactInfo } = req.body;

      const updated = await this.service.updateContactInfo(userId, contactInfo);

      res.status(200).json(createSuccessResponse({ preferences: updated }, 'Contact info updated successfully'));
    } catch (error) {
      logger.error('Error updating contact info', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async enableNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const updated = await this.service.enableNotifications(userId);

      res.status(200).json(createSuccessResponse({ preferences: updated }, 'Notifications enabled'));
    } catch (error) {
      logger.error('Error enabling notifications', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async disableNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const updated = await this.service.disableNotifications(userId);

      res.status(200).json(createSuccessResponse({ preferences: updated }, 'Notifications disabled'));
    } catch (error) {
      logger.error('Error disabling notifications', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async enableChannel(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { channel } = req.body;

      const updated = await this.service.enableChannel(userId, channel);

      res.status(200).json(createSuccessResponse({ preferences: updated }, `Channel ${channel} enabled`));
    } catch (error) {
      logger.error('Error enabling channel', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async disableChannel(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { channel } = req.body;

      const updated = await this.service.disableChannel(userId, channel);

      res.status(200).json(createSuccessResponse({ preferences: updated }, `Channel ${channel} disabled`));
    } catch (error) {
      logger.error('Error disabling channel', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async setQuietHours(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { startTime, endTime, timezone } = req.body;

      const updated = await this.service.setQuietHours(userId, startTime, endTime, timezone);

      res.status(200).json(createSuccessResponse({ preferences: updated }, 'Quiet hours set successfully'));
    } catch (error) {
      logger.error('Error setting quiet hours', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async disableQuietHours(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const updated = await this.service.disableQuietHours(userId);

      res.status(200).json(createSuccessResponse({ preferences: updated }, 'Quiet hours disabled'));
    } catch (error) {
      logger.error('Error disabling quiet hours', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async unsubscribeFromCategory(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { category } = req.body;

      const updated = await this.service.unsubscribeFromCategory(userId, category);

      res.status(200).json(createSuccessResponse({ preferences: updated }, `Unsubscribed from ${category}`));
    } catch (error) {
      logger.error('Error unsubscribing from category', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async subscribeToCategory(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { category } = req.body;

      const updated = await this.service.subscribeToCategory(userId, category);

      res.status(200).json(createSuccessResponse({ preferences: updated }, `Subscribed to ${category}`));
    } catch (error) {
      logger.error('Error subscribing to category', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default NotificationPreferenceController;

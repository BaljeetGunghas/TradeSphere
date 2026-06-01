import type { Request, Response } from 'express';
import SubscriptionService from '../services/subscription.service.js';
import RbacService from '../services/rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('SubscriptionController');

export class SubscriptionController {
  private service: SubscriptionService;
  private rbacService: RbacService;

  constructor() {
    this.service = new SubscriptionService();
    this.rbacService = new RbacService();
  }

  async createSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { clientId, providerId, plan, billingCycle, paymentMethod, autoRenew } = req.body;

      const subscription = await this.service.createSubscription({
        clientId,
        providerId,
        plan,
        billingCycle,
        paymentMethod,
        autoRenew,
      });

      res.status(201).json(createSuccessResponse({ subscription }, 'Subscription created successfully'));
    } catch (error) {
      logger.error('Error creating subscription', error);
      const appError = error instanceof AppError ? error : new AppError('CREATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const subscription = await this.service.getSubscriptionById(id);

      res.status(200).json(createSuccessResponse({ subscription }, 'Subscription retrieved successfully'));
    } catch (error) {
      logger.error('Error getting subscription', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getClientSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const { clientId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.service.getClientSubscriptions(clientId, page, limit);

      res.status(200).json(createSuccessResponse(result, 'Client subscriptions retrieved successfully'));
    } catch (error) {
      logger.error('Error getting client subscriptions', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getProviderSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const { providerId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.service.getProviderSubscriptions(providerId, page, limit);

      res.status(200).json(createSuccessResponse(result, 'Provider subscriptions retrieved successfully'));
    } catch (error) {
      logger.error('Error getting provider subscriptions', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;

      let result;

      if (search) {
        result = await this.service.searchSubscriptions(search, page, limit);
      } else {
        result = await this.service.listSubscriptions(page, limit);
      }

      res.status(200).json(createSuccessResponse(result, 'Subscriptions retrieved successfully'));
    } catch (error) {
      logger.error('Error listing subscriptions', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const subscription = await this.service.updateSubscriptionStatus(id, status);

      res.status(200).json(createSuccessResponse({ subscription }, 'Status updated successfully'));
    } catch (error) {
      logger.error('Error updating status', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async recordPayment(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { amount, transactionId } = req.body;

      const subscription = await this.service.recordPayment(id, amount, transactionId);

      res.status(200).json(createSuccessResponse({ subscription }, 'Payment recorded successfully'));
    } catch (error) {
      logger.error('Error recording payment', error);
      const appError = error instanceof AppError ? error : new AppError('PAYMENT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateUsage(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { tradesUsed, portfolioValueUsed } = req.body;

      const subscription = await this.service.updateUsage(id, tradesUsed, portfolioValueUsed);

      res.status(200).json(createSuccessResponse({ subscription }, 'Usage updated successfully'));
    } catch (error) {
      logger.error('Error updating usage', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async renewSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const subscription = await this.service.renewSubscription(id);

      res.status(200).json(createSuccessResponse({ subscription }, 'Subscription renewed successfully'));
    } catch (error) {
      logger.error('Error renewing subscription', error);
      const appError = error instanceof AppError ? error : new AppError('RENEW_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async cancelSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const subscription = await this.service.cancelSubscription(id, reason);

      res.status(200).json(createSuccessResponse({ subscription }, 'Subscription cancelled successfully'));
    } catch (error) {
      logger.error('Error cancelling subscription', error);
      const appError = error instanceof AppError ? error : new AppError('CANCEL_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await this.service.deleteSubscription(id);

      res.status(200).json(createSuccessResponse({}, 'Subscription deleted successfully'));
    } catch (error) {
      logger.error('Error deleting subscription', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_ERROR', (error as any).message, 500);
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

  async getPlanStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { plan } = req.params;
      const statistics = await this.service.getPlanStatistics(plan);

      res.status(200).json(createSuccessResponse({ statistics }, 'Plan statistics retrieved successfully'));
    } catch (error) {
      logger.error('Error getting plan statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getExpiringSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const days = parseInt(req.query.days as string) || 7;
      const subscriptions = await this.service.getExpiringSubscriptions(days);

      res.status(200).json(createSuccessResponse({ subscriptions, count: subscriptions.length }, 'Expiring subscriptions retrieved successfully'));
    } catch (error) {
      logger.error('Error getting expiring subscriptions', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getUpcomingBillings(req: Request, res: Response): Promise<void> {
    try {
      const days = parseInt(req.query.days as string) || 7;
      const subscriptions = await this.service.getUpcomingBillings(days);

      res.status(200).json(createSuccessResponse({ subscriptions, count: subscriptions.length }, 'Upcoming billings retrieved successfully'));
    } catch (error) {
      logger.error('Error getting upcoming billings', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async upgradePlan(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { newPlan } = req.body;

      const subscription = await this.service.upgradePlan(id, newPlan);

      res.status(200).json(createSuccessResponse({ subscription }, 'Plan upgraded successfully'));
    } catch (error) {
      logger.error('Error upgrading plan', error);
      const appError = error instanceof AppError ? error : new AppError('UPGRADE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async downgradePlan(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { newPlan } = req.body;

      const subscription = await this.service.downgradePlan(id, newPlan);

      res.status(200).json(createSuccessResponse({ subscription }, 'Plan downgraded successfully'));
    } catch (error) {
      logger.error('Error downgrading plan', error);
      const appError = error instanceof AppError ? error : new AppError('DOWNGRADE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async exportSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const subscriptions = await this.service.exportSubscriptions();

      res.status(200).json(createSuccessResponse({ subscriptions, count: subscriptions.length }, 'Subscriptions exported successfully'));
    } catch (error) {
      logger.error('Error exporting subscriptions', error);
      const appError = error instanceof AppError ? error : new AppError('EXPORT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default SubscriptionController;

import type { Request, Response } from 'express';
import ProviderService from '../services/provider.service.js';
import RbacService from '../services/rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('ProviderController');

export class ProviderController {
  private providerService: ProviderService;
  private rbacService: RbacService;

  constructor() {
    this.providerService = new ProviderService();
    this.rbacService = new RbacService();
  }

  async createProvider(req: Request, res: Response): Promise<void> {
    try {
      const { userId, businessName, displayName, experienceYears, specializations, bio, subscriptionPlan, clientLimit } = req.body;

      const provider = await this.providerService.createProvider({
        userId,
        businessName,
        displayName,
        experienceYears,
        specializations,
        bio,
        subscriptionPlan,
        clientLimit,
      });

      res.status(201).json(
        createSuccessResponse({ provider }, 'Provider created successfully')
      );
    } catch (error) {
      logger.error('Error creating provider', error);
      const appError = error instanceof AppError ? error : new AppError('CREATE_PROVIDER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getProvider(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const provider = await this.providerService.getProviderById(id);

      res.status(200).json(
        createSuccessResponse({ provider }, 'Provider retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting provider', error);
      const appError = error instanceof AppError ? error : new AppError('GET_PROVIDER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getProviderByUserId(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const provider = await this.providerService.getProviderByUserId(userId);

      res.status(200).json(
        createSuccessResponse({ provider }, 'Provider retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting provider by user ID', error);
      const appError = error instanceof AppError ? error : new AppError('GET_PROVIDER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listProviders(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const status = req.query.status as string;
      const verified = req.query.verified as string;

      let result;

      if (search) {
        result = await this.providerService.searchProviders(search, page, limit);
      } else {
        const filters: Record<string, any> = {};
        if (status) filters.status = status;
        if (verified === 'true') filters.isVerified = true;

        result = await this.providerService.listProviders(page, limit, filters);
      }

      res.status(200).json(
        createSuccessResponse(result, 'Providers retrieved successfully')
      );
    } catch (error) {
      logger.error('Error listing providers', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_PROVIDERS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateProvider(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const provider = await this.providerService.updateProvider(id, updateData);

      res.status(200).json(
        createSuccessResponse({ provider }, 'Provider updated successfully')
      );
    } catch (error) {
      logger.error('Error updating provider', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_PROVIDER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const provider = await this.providerService.updateStatus(id, status);

      res.status(200).json(
        createSuccessResponse({ provider }, 'Status updated successfully')
      );
    } catch (error) {
      logger.error('Error updating status', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_STATUS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async verifyProvider(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const provider = await this.providerService.verifyProvider(id, status);

      res.status(200).json(
        createSuccessResponse({ provider }, 'Provider verified successfully')
      );
    } catch (error) {
      logger.error('Error verifying provider', error);
      const appError = error instanceof AppError ? error : new AppError('VERIFY_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateKyc(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const provider = await this.providerService.updateKycStatus(id, status);

      res.status(200).json(
        createSuccessResponse({ provider }, 'KYC status updated successfully')
      );
    } catch (error) {
      logger.error('Error updating KYC', error);
      const appError = error instanceof AppError ? error : new AppError('KYC_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateSettings(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const settings = req.body;

      const provider = await this.providerService.updateSettings(id, settings);

      res.status(200).json(
        createSuccessResponse({ provider }, 'Settings updated successfully')
      );
    } catch (error) {
      logger.error('Error updating settings', error);
      const appError = error instanceof AppError ? error : new AppError('SETTINGS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteProvider(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await this.providerService.deleteProvider(id);

      res.status(200).json(
        createSuccessResponse({}, 'Provider deleted successfully')
      );
    } catch (error) {
      logger.error('Error deleting provider', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_PROVIDER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const statistics = await this.providerService.getStatistics();

      res.status(200).json(
        createSuccessResponse({ statistics }, 'Statistics retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getDashboard(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const dashboard = await this.providerService.getDashboardSummary(id);

      res.status(200).json(
        createSuccessResponse({ dashboard }, 'Dashboard retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting dashboard', error);
      const appError = error instanceof AppError ? error : new AppError('DASHBOARD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getPublicProfile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const profile = await this.providerService.getPublicProfile(id);

      res.status(200).json(
        createSuccessResponse({ profile }, 'Profile retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting public profile', error);
      const appError = error instanceof AppError ? error : new AppError('PROFILE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async exportProviders(req: Request, res: Response): Promise<void> {
    try {
      const data = await this.providerService.exportProviders();

      res.status(200).json(
        createSuccessResponse({ providers: data, count: data.length }, 'Providers exported successfully')
      );
    } catch (error) {
      logger.error('Error exporting providers', error);
      const appError = error instanceof AppError ? error : new AppError('EXPORT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default ProviderController;

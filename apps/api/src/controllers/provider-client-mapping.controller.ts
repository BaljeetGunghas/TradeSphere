import type { Request, Response } from 'express';
import ProviderClientMappingService from '../services/provider-client-mapping.service.js';
import RbacService from '../services/rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('ProviderClientMappingController');

export class ProviderClientMappingController {
  private service: ProviderClientMappingService;
  private rbacService: RbacService;

  constructor() {
    this.service = new ProviderClientMappingService();
    this.rbacService = new RbacService();
  }

  async assignClient(req: Request, res: Response): Promise<void> {
    try {
      const { providerId, clientId, commissionType, commissionRate, commissionFixed } = req.body;
      const userId = (req as any).user?.id;

      const mapping = await this.service.assignClientToProvider({
        providerId,
        clientId,
        assignedBy: userId,
        commissionType,
        commissionRate,
        commissionFixed,
      });

      res.status(201).json(createSuccessResponse({ mapping }, 'Client assigned successfully'));
    } catch (error) {
      logger.error('Error assigning client', error);
      const appError = error instanceof AppError ? error : new AppError('ASSIGN_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async unassignClient(req: Request, res: Response): Promise<void> {
    try {
      const { providerId, clientId } = req.params;

      await this.service.unassignClientFromProvider(providerId, clientId);

      res.status(200).json(createSuccessResponse({}, 'Client unassigned successfully'));
    } catch (error) {
      logger.error('Error unassigning client', error);
      const appError = error instanceof AppError ? error : new AppError('UNASSIGN_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getMapping(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const mapping = await this.service.getMappingById(id);

      res.status(200).json(createSuccessResponse({ mapping }, 'Mapping retrieved successfully'));
    } catch (error) {
      logger.error('Error getting mapping', error);
      const appError = error instanceof AppError ? error : new AppError('GET_MAPPING_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getProviderClients(req: Request, res: Response): Promise<void> {
    try {
      const { providerId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.service.getProviderClients(providerId, page, limit);

      res.status(200).json(createSuccessResponse(result, 'Provider clients retrieved successfully'));
    } catch (error) {
      logger.error('Error getting provider clients', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getClientProviders(req: Request, res: Response): Promise<void> {
    try {
      const { clientId } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.service.getClientProviders(clientId, page, limit);

      res.status(200).json(createSuccessResponse(result, 'Client providers retrieved successfully'));
    } catch (error) {
      logger.error('Error getting client providers', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateMappingStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const mapping = await this.service.updateMappingStatus(id, status);

      res.status(200).json(createSuccessResponse({ mapping }, 'Mapping status updated successfully'));
    } catch (error) {
      logger.error('Error updating mapping status', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateCommission(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const commissionData = req.body;

      const isValid = await this.service.validateCommissionStructure(commissionData);
      if (!isValid) throw new AppError('INVALID_COMMISSION', 'Invalid commission structure', 400);

      const mapping = await this.service.updateCommission(id, commissionData);

      res.status(200).json(createSuccessResponse({ mapping }, 'Commission updated successfully'));
    } catch (error) {
      logger.error('Error updating commission', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async recordTransaction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { tradeSize, commission } = req.body;

      const mapping = await this.service.recordTransaction(id, tradeSize, commission);

      res.status(200).json(createSuccessResponse({ mapping }, 'Transaction recorded successfully'));
    } catch (error) {
      logger.error('Error recording transaction', error);
      const appError = error instanceof AppError ? error : new AppError('RECORD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listMappings(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const status = req.query.status as string;

      let result;

      if (search) {
        result = await this.service.searchMappings(search, page, limit);
      } else if (status) {
        result = await this.service.getMappingsByStatus(status, page, limit);
      } else {
        result = await this.service.listAllMappings(page, limit);
      }

      res.status(200).json(createSuccessResponse(result, 'Mappings retrieved successfully'));
    } catch (error) {
      logger.error('Error listing mappings', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_ERROR', (error as any).message, 500);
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

  async getProviderStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { providerId } = req.params;
      const statistics = await this.service.getProviderStatistics(providerId);

      res.status(200).json(createSuccessResponse({ statistics }, 'Provider statistics retrieved successfully'));
    } catch (error) {
      logger.error('Error getting provider statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updatePreferences(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const preferences = req.body;

      const mapping = await this.service.updatePreferences(id, preferences);

      res.status(200).json(createSuccessResponse({ mapping }, 'Preferences updated successfully'));
    } catch (error) {
      logger.error('Error updating preferences', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async bulkAssignClients(req: Request, res: Response): Promise<void> {
    try {
      const { providerId, clientIds } = req.body;
      const userId = (req as any).user?.id;

      const mappings = await this.service.bulkAssignClients(providerId, clientIds, userId);

      res.status(201).json(createSuccessResponse({ mappings, count: mappings.length }, 'Clients bulk assigned successfully'));
    } catch (error) {
      logger.error('Error bulk assigning clients', error);
      const appError = error instanceof AppError ? error : new AppError('BULK_ASSIGN_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async exportMappings(req: Request, res: Response): Promise<void> {
    try {
      const mappings = await this.service.exportMappings();

      res.status(200).json(createSuccessResponse({ mappings, count: mappings.length }, 'Mappings exported successfully'));
    } catch (error) {
      logger.error('Error exporting mappings', error);
      const appError = error instanceof AppError ? error : new AppError('EXPORT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default ProviderClientMappingController;

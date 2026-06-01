import type { Request, Response } from 'express';
import ClientService from '../services/client.service.js';
import RbacService from '../services/rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('ClientController');

export class ClientController {
  private clientService: ClientService;
  private rbacService: RbacService;

  constructor() {
    this.clientService = new ClientService();
    this.rbacService = new RbacService();
  }

  async createClient(req: Request, res: Response): Promise<void> {
    try {
      const { userId, riskProfile, investmentExperience, tradingExperience, providerId, subscriptionId, defaultCapital } = req.body;

      const client = await this.clientService.createClient({
        userId,
        riskProfile,
        investmentExperience,
        tradingExperience,
        providerId,
        subscriptionId,
        defaultCapital,
      });

      res.status(201).json(createSuccessResponse({ client }, 'Client created successfully'));
    } catch (error) {
      logger.error('Error creating client', error);
      const appError = error instanceof AppError ? error : new AppError('CREATE_CLIENT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getClient(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const client = await this.clientService.getClientById(id);

      res.status(200).json(createSuccessResponse({ client }, 'Client retrieved successfully'));
    } catch (error) {
      logger.error('Error getting client', error);
      const appError = error instanceof AppError ? error : new AppError('GET_CLIENT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getClientByUserId(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const client = await this.clientService.getClientByUserId(userId);

      res.status(200).json(createSuccessResponse({ client }, 'Client retrieved successfully'));
    } catch (error) {
      logger.error('Error getting client by user ID', error);
      const appError = error instanceof AppError ? error : new AppError('GET_CLIENT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listClients(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const providerId = req.query.providerId as string;

      let result;

      if (search) {
        result = await this.clientService.searchClients(search, page, limit);
      } else if (providerId) {
        result = await this.clientService.getClientsByProvider(providerId, page, limit);
      } else {
        result = await this.clientService.listClients(page, limit);
      }

      res.status(200).json(createSuccessResponse(result, 'Clients retrieved successfully'));
    } catch (error) {
      logger.error('Error listing clients', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_CLIENTS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateClient(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const client = await this.clientService.updateClient(id, updateData);

      res.status(200).json(createSuccessResponse({ client }, 'Client updated successfully'));
    } catch (error) {
      logger.error('Error updating client', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_CLIENT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const client = await this.clientService.updateStatus(id, status);

      res.status(200).json(createSuccessResponse({ client }, 'Status updated successfully'));
    } catch (error) {
      logger.error('Error updating status', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_STATUS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async verifyClient(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const client = await this.clientService.verifyClient(id, status);

      res.status(200).json(createSuccessResponse({ client }, 'Client verified successfully'));
    } catch (error) {
      logger.error('Error verifying client', error);
      const appError = error instanceof AppError ? error : new AppError('VERIFY_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateKyc(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const client = await this.clientService.updateKycStatus(id, status);

      res.status(200).json(createSuccessResponse({ client }, 'KYC status updated successfully'));
    } catch (error) {
      logger.error('Error updating KYC', error);
      const appError = error instanceof AppError ? error : new AppError('KYC_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateRiskProfile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { riskProfile } = req.body;

      const client = await this.clientService.updateRiskProfile(id, riskProfile);

      res.status(200).json(createSuccessResponse({ client }, 'Risk profile updated successfully'));
    } catch (error) {
      logger.error('Error updating risk profile', error);
      const appError = error instanceof AppError ? error : new AppError('RISK_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updatePreferences(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const preferences = req.body;

      const client = await this.clientService.updatePreferences(id, preferences);

      res.status(200).json(createSuccessResponse({ client }, 'Preferences updated successfully'));
    } catch (error) {
      logger.error('Error updating preferences', error);
      const appError = error instanceof AppError ? error : new AppError('PREFERENCES_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteClient(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await this.clientService.deleteClient(id);

      res.status(200).json(createSuccessResponse({}, 'Client deleted successfully'));
    } catch (error) {
      logger.error('Error deleting client', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_CLIENT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const statistics = await this.clientService.getStatistics();

      res.status(200).json(createSuccessResponse({ statistics }, 'Statistics retrieved successfully'));
    } catch (error) {
      logger.error('Error getting statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getDashboard(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const dashboard = await this.clientService.getDashboardSummary(id);

      res.status(200).json(createSuccessResponse({ dashboard }, 'Dashboard retrieved successfully'));
    } catch (error) {
      logger.error('Error getting dashboard', error);
      const appError = error instanceof AppError ? error : new AppError('DASHBOARD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async exportClients(req: Request, res: Response): Promise<void> {
    try {
      const data = await this.clientService.exportClients();

      res.status(200).json(createSuccessResponse({ clients: data, count: data.length }, 'Clients exported successfully'));
    } catch (error) {
      logger.error('Error exporting clients', error);
      const appError = error instanceof AppError ? error : new AppError('EXPORT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default ClientController;

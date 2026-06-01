import { v4 as uuidv4 } from 'uuid';
import ClientRepository from '../database/repositories/ClientRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';
import type { IClient } from '../database/models/Client.model.js';

const logger = createLogger('ClientService');

export interface CreateClientInput {
  userId: string;
  riskProfile: string;
  investmentExperience: string;
  tradingExperience: number;
  providerId?: string;
  subscriptionId?: string;
  defaultCapital?: number;
}

export interface UpdateClientInput {
  riskProfile?: string;
  investmentExperience?: string;
  investmentGoals?: string[];
  tradingExperience?: number;
  preferredSegments?: string[];
  preferredInstruments?: string[];
}

export class ClientService {
  private clientRepository: ClientRepository;
  private userRepository: UserRepository;

  constructor() {
    this.clientRepository = new ClientRepository();
    this.userRepository = new UserRepository();
  }

  private generateClientCode(): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `CLI${timestamp}${random}`;
  }

  async createClient(input: CreateClientInput): Promise<IClient> {
    try {
      const user = await this.userRepository.findById(input.userId);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      if (user.role !== 'CLIENT') {
        throw new AppError('INVALID_ROLE', 'User must have CLIENT role', 400);
      }

      const existing = await this.clientRepository.findByUserId(input.userId);
      if (existing) {
        throw new AppError('CLIENT_EXISTS', 'Client profile already exists', 409);
      }

      const client = await this.clientRepository.create({
        userId: input.userId,
        clientCode: this.generateClientCode(),
        riskProfile: input.riskProfile,
        investmentExperience: input.investmentExperience,
        tradingExperience: input.tradingExperience,
        providerId: input.providerId,
        subscriptionId: input.subscriptionId,
        defaultCapital: input.defaultCapital || 100000,
        availableCapital: input.defaultCapital || 100000,
        usedCapital: 0,
        portfolioValue: 0,
        profitLoss: 0,
        profitLossPercentage: 0,
        accountStatus: 'ACTIVE',
        verificationStatus: 'PENDING',
        kycStatus: 'PENDING',
        tenantId: user.tenantId,
      });

      logger.info(`Client created: ${client.clientCode}`);
      return client;
    } catch (error) {
      logger.error('Error creating client', error);
      throw error;
    }
  }

  async getClientById(id: string): Promise<IClient> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }
      return client;
    } catch (error) {
      logger.error('Error getting client', error);
      throw error;
    }
  }

  async getClientByUserId(userId: string): Promise<IClient> {
    try {
      const client = await this.clientRepository.findByUserId(userId);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client profile not found', 404);
      }
      return client;
    } catch (error) {
      logger.error('Error getting client by user ID', error);
      throw error;
    }
  }

  async listClients(
    page: number = 1,
    limit: number = 10,
    filters: Record<string, any> = {}
  ): Promise<{ clients: IClient[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const { clients, total } = await this.clientRepository.findAll(filters, page, limit);

      return {
        clients,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error listing clients', error);
      throw error;
    }
  }

  async searchClients(
    query: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ clients: IClient[]; total: number }> {
    try {
      return await this.clientRepository.search(query, page, limit);
    } catch (error) {
      logger.error('Error searching clients', error);
      throw error;
    }
  }

  async getClientsByProvider(
    providerId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ clients: IClient[]; total: number }> {
    try {
      return await this.clientRepository.findByProviderId(providerId, page, limit);
    } catch (error) {
      logger.error('Error getting clients by provider', error);
      throw error;
    }
  }

  async updateClient(id: string, input: UpdateClientInput): Promise<IClient> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      const updated = await this.clientRepository.update(id, input);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update client', 500);
      }

      logger.info(`Client updated: ${id}`);
      return updated;
    } catch (error) {
      logger.error('Error updating client', error);
      throw error;
    }
  }

  async updateStatus(id: string, status: string): Promise<IClient> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      const updated = await this.clientRepository.updateStatus(id, status);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update status', 500);
      }

      logger.info(`Client status updated: ${id} -> ${status}`);
      return updated;
    } catch (error) {
      logger.error('Error updating client status', error);
      throw error;
    }
  }

  async verifyClient(id: string, status: string): Promise<IClient> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      const updated = await this.clientRepository.updateVerificationStatus(id, status);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update verification status', 500);
      }

      logger.info(`Client verified: ${id} -> ${status}`);
      return updated;
    } catch (error) {
      logger.error('Error verifying client', error);
      throw error;
    }
  }

  async updateKycStatus(id: string, status: string): Promise<IClient> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      const updated = await this.clientRepository.updateKycStatus(id, status);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update KYC status', 500);
      }

      logger.info(`Client KYC updated: ${id} -> ${status}`);
      return updated;
    } catch (error) {
      logger.error('Error updating client KYC', error);
      throw error;
    }
  }

  async updateRiskProfile(id: string, profile: string): Promise<IClient> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      const updated = await this.clientRepository.updateRiskProfile(id, profile);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update risk profile', 500);
      }

      logger.info(`Client risk profile updated: ${id} -> ${profile}`);
      return updated;
    } catch (error) {
      logger.error('Error updating client risk profile', error);
      throw error;
    }
  }

  async updatePreferences(id: string, preferences: any): Promise<IClient> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      const updated = await this.clientRepository.updatePreferences(id, preferences);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update preferences', 500);
      }

      logger.info(`Client preferences updated: ${id}`);
      return updated;
    } catch (error) {
      logger.error('Error updating client preferences', error);
      throw error;
    }
  }

  async deleteClient(id: string): Promise<void> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      await this.clientRepository.softDelete(id);
      logger.info(`Client deleted: ${id}`);
    } catch (error) {
      logger.error('Error deleting client', error);
      throw error;
    }
  }

  async updateCapital(id: string, available: number, used: number): Promise<IClient | null> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      return await this.clientRepository.updateCapital(id, available, used);
    } catch (error) {
      logger.error('Error updating capital', error);
      throw error;
    }
  }

  async updatePortfolioMetrics(
    id: string,
    portfolioValue: number,
    profitLoss: number
  ): Promise<IClient | null> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      const profitLossPercentage =
        client.availableCapital > 0 ? (profitLoss / client.availableCapital) * 100 : 0;

      return await this.clientRepository.updatePortfolio(
        id,
        portfolioValue,
        profitLoss,
        profitLossPercentage
      );
    } catch (error) {
      logger.error('Error updating portfolio metrics', error);
      throw error;
    }
  }

  async getStatistics(): Promise<{
    total: number;
    active: number;
    verified: number;
    kycApproved: number;
    totalCapital: number;
    totalProfitLoss: number;
  }> {
    try {
      return await this.clientRepository.getStatistics();
    } catch (error) {
      logger.error('Error getting statistics', error);
      throw error;
    }
  }

  async exportClients(): Promise<any[]> {
    try {
      const { clients } = await this.clientRepository.findAll({}, 1, 10000);

      return clients.map(c => ({
        clientCode: c.clientCode,
        riskProfile: c.riskProfile,
        investmentExperience: c.investmentExperience,
        accountStatus: c.accountStatus,
        kycStatus: c.kycStatus,
        verificationStatus: c.verificationStatus,
        defaultCapital: c.defaultCapital,
        availableCapital: c.availableCapital,
        usedCapital: c.usedCapital,
        portfolioValue: c.portfolioValue,
        profitLoss: c.profitLoss,
        createdAt: c.createdAt,
      }));
    } catch (error) {
      logger.error('Error exporting clients', error);
      throw error;
    }
  }

  async getDashboardSummary(id: string): Promise<any> {
    try {
      const client = await this.clientRepository.findById(id);
      if (!client) {
        throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);
      }

      return {
        clientCode: client.clientCode,
        riskProfile: client.riskProfile,
        accountStatus: client.accountStatus,
        kycStatus: client.kycStatus,
        verificationStatus: client.verificationStatus,
        defaultCapital: client.defaultCapital,
        availableCapital: client.availableCapital,
        usedCapital: client.usedCapital,
        portfolioValue: client.portfolioValue,
        profitLoss: client.profitLoss,
        profitLossPercentage: client.profitLossPercentage,
        lastActivityAt: client.lastActivityAt,
      };
    } catch (error) {
      logger.error('Error getting dashboard summary', error);
      throw error;
    }
  }
}

export default ClientService;

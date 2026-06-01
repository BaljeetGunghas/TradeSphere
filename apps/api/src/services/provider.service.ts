import ProviderRepository from '../database/repositories/ProviderRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';
import { createLogger } from '../utils/logger.js';
import { EncryptionService } from '../utils/encryption.js';
import { AppError } from '@repo/types';
import type { IProvider } from '../database/models/Provider.model.js';

const logger = createLogger('ProviderService');

export interface CreateProviderInput {
  userId: string;
  businessName: string;
  displayName: string;
  experienceYears: number;
  specializations?: string[];
  bio?: string;
  website?: string;
  subscriptionPlan?: string;
  clientLimit?: number;
  commissionType?: string;
  commissionValue?: number;
}

export interface UpdateProviderInput {
  businessName?: string;
  displayName?: string;
  experienceYears?: number;
  specializations?: string[];
  bio?: string;
  profileImage?: string;
  website?: string;
  socialLinks?: any;
  certifications?: string[];
  languages?: string[];
}

export class ProviderService {
  private providerRepository: ProviderRepository;
  private userRepository: UserRepository;

  constructor() {
    this.providerRepository = new ProviderRepository();
    this.userRepository = new UserRepository();
  }

  private generateProviderCode(): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PROV${timestamp}${random}`;
  }

  async createProvider(input: CreateProviderInput): Promise<IProvider> {
    try {
      const user = await this.userRepository.findById(input.userId);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      if (user.role !== 'SERVICE_PROVIDER') {
        throw new AppError('INVALID_ROLE', 'User must have SERVICE_PROVIDER role', 400);
      }

      const existing = await this.providerRepository.findByUserId(input.userId);
      if (existing) {
        throw new AppError('PROVIDER_EXISTS', 'Provider profile already exists', 409);
      }

      const provider = await this.providerRepository.create({
        userId: input.userId,
        providerCode: this.generateProviderCode(),
        businessName: input.businessName,
        displayName: input.displayName,
        experienceYears: input.experienceYears,
        specializations: input.specializations || [],
        bio: input.bio,
        subscriptionPlan: input.subscriptionPlan || 'BASIC',
        clientLimit: input.clientLimit || 10,
        commissionType: input.commissionType || 'PERCENTAGE',
        commissionValue: input.commissionValue || 0,
        status: 'ACTIVE',
        verificationStatus: 'PENDING',
        kycStatus: 'PENDING',
        tenantId: user.tenantId,
      });

      logger.info(`Provider created: ${provider.providerCode}`);
      return provider;
    } catch (error) {
      logger.error('Error creating provider', error);
      throw error;
    }
  }

  async getProviderById(id: string): Promise<IProvider> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }
      return provider;
    } catch (error) {
      logger.error('Error getting provider', error);
      throw error;
    }
  }

  async getProviderByUserId(userId: string): Promise<IProvider> {
    try {
      const provider = await this.providerRepository.findByUserId(userId);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider profile not found', 404);
      }
      return provider;
    } catch (error) {
      logger.error('Error getting provider by user ID', error);
      throw error;
    }
  }

  async listProviders(
    page: number = 1,
    limit: number = 10,
    filters: Record<string, any> = {}
  ): Promise<{ providers: IProvider[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const { providers, total } = await this.providerRepository.findAll(filters, page, limit);

      return {
        providers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error listing providers', error);
      throw error;
    }
  }

  async searchProviders(
    query: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ providers: IProvider[]; total: number }> {
    try {
      return await this.providerRepository.search(query, page, limit);
    } catch (error) {
      logger.error('Error searching providers', error);
      throw error;
    }
  }

  async getActiveProviders(page: number = 1, limit: number = 10): Promise<{
    providers: IProvider[];
    total: number;
  }> {
    try {
      return await this.providerRepository.findActive(page, limit);
    } catch (error) {
      logger.error('Error getting active providers', error);
      throw error;
    }
  }

  async updateProvider(id: string, input: UpdateProviderInput): Promise<IProvider> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      const updated = await this.providerRepository.update(id, input);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update provider', 500);
      }

      logger.info(`Provider updated: ${id}`);
      return updated;
    } catch (error) {
      logger.error('Error updating provider', error);
      throw error;
    }
  }

  async updateStatus(id: string, status: string): Promise<IProvider> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      const updated = await this.providerRepository.updateStatus(id, status);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update status', 500);
      }

      logger.info(`Provider status updated: ${id} -> ${status}`);
      return updated;
    } catch (error) {
      logger.error('Error updating provider status', error);
      throw error;
    }
  }

  async verifyProvider(id: string, status: string): Promise<IProvider> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      const updated = await this.providerRepository.updateVerificationStatus(id, status);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update verification status', 500);
      }

      logger.info(`Provider verified: ${id} -> ${status}`);
      return updated;
    } catch (error) {
      logger.error('Error verifying provider', error);
      throw error;
    }
  }

  async updateKycStatus(id: string, status: string): Promise<IProvider> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      const updated = await this.providerRepository.updateKycStatus(id, status);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update KYC status', 500);
      }

      logger.info(`Provider KYC updated: ${id} -> ${status}`);
      return updated;
    } catch (error) {
      logger.error('Error updating provider KYC', error);
      throw error;
    }
  }

  async updateSettings(id: string, settings: any): Promise<IProvider> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      const updated = await this.providerRepository.updateSettings(id, settings);
      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update settings', 500);
      }

      logger.info(`Provider settings updated: ${id}`);
      return updated;
    } catch (error) {
      logger.error('Error updating provider settings', error);
      throw error;
    }
  }

  async deleteProvider(id: string): Promise<void> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      await this.providerRepository.softDelete(id);
      logger.info(`Provider deleted: ${id}`);
    } catch (error) {
      logger.error('Error deleting provider', error);
      throw error;
    }
  }

  async getStatistics(): Promise<{
    total: number;
    active: number;
    verified: number;
    kycApproved: number;
    averageRating: number;
  }> {
    try {
      return await this.providerRepository.getStatistics();
    } catch (error) {
      logger.error('Error getting statistics', error);
      throw error;
    }
  }

  async getCapacityStatus(id: string): Promise<{
    clientLimit: number;
    activeClientCount: number;
    availableCapacity: number;
    utilizationPercentage: number;
  } | null> {
    try {
      return await this.providerRepository.getCapacityStatus(id);
    } catch (error) {
      logger.error('Error getting capacity status', error);
      throw error;
    }
  }

  async hasCapacity(id: string): Promise<boolean> {
    try {
      return await this.providerRepository.hasCapacity(id);
    } catch (error) {
      logger.error('Error checking capacity', error);
      throw error;
    }
  }

  async incrementClientCount(id: string, increment: number = 1): Promise<IProvider | null> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      if (!await this.hasCapacity(id)) {
        throw new AppError('CAPACITY_EXCEEDED', 'Provider has reached client limit', 400);
      }

      return await this.providerRepository.incrementClientCount(id, increment);
    } catch (error) {
      logger.error('Error incrementing client count', error);
      throw error;
    }
  }

  async updateRating(id: string, rating: number): Promise<IProvider | null> {
    try {
      if (rating < 0 || rating > 5) {
        throw new AppError('INVALID_RATING', 'Rating must be between 0 and 5', 400);
      }

      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      return await this.providerRepository.updateRating(id, rating);
    } catch (error) {
      logger.error('Error updating rating', error);
      throw error;
    }
  }

  async exportProviders(): Promise<any[]> {
    try {
      const { providers } = await this.providerRepository.findAll({}, 1, 10000);

      return providers.map(p => ({
        providerCode: p.providerCode,
        businessName: p.businessName,
        displayName: p.displayName,
        experienceYears: p.experienceYears,
        status: p.status,
        isVerified: p.isVerified,
        kycStatus: p.kycStatus,
        rating: p.rating,
        activeClientCount: p.activeClientCount,
        clientLimit: p.clientLimit,
        createdAt: p.createdAt,
      }));
    } catch (error) {
      logger.error('Error exporting providers', error);
      throw error;
    }
  }

  async getDashboardSummary(id: string): Promise<any> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      const capacity = await this.getCapacityStatus(id);

      return {
        providerCode: provider.providerCode,
        businessName: provider.businessName,
        status: provider.status,
        isVerified: provider.isVerified,
        kycStatus: provider.kycStatus,
        rating: provider.rating,
        capacity,
        subscriptionPlan: provider.subscriptionPlan,
        commissionType: provider.commissionType,
        commissionValue: provider.commissionValue,
      };
    } catch (error) {
      logger.error('Error getting dashboard summary', error);
      throw error;
    }
  }

  async getPublicProfile(id: string): Promise<any> {
    try {
      const provider = await this.providerRepository.findById(id);
      if (!provider) {
        throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);
      }

      if (provider.status !== 'ACTIVE' || !provider.isVerified) {
        throw new AppError('PROVIDER_UNAVAILABLE', 'Provider profile not available', 403);
      }

      return {
        id: provider._id,
        businessName: provider.businessName,
        displayName: provider.displayName,
        bio: provider.bio,
        profileImage: provider.profileImage,
        rating: provider.rating,
        specializations: provider.specializations,
        certifications: provider.certifications,
        website: provider.website,
        socialLinks: provider.socialLinks,
        experienceYears: provider.experienceYears,
      };
    } catch (error) {
      logger.error('Error getting public profile', error);
      throw error;
    }
  }
}

export default ProviderService;

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import ProviderService from '../../services/provider.service.js';
import ProviderRepository from '../../database/repositories/ProviderRepository.js';
import UserRepository from '../../database/repositories/UserRepository.js';

vi.mock('../../database/repositories/ProviderRepository.js');
vi.mock('../../database/repositories/UserRepository.js');

describe('ProviderService', () => {
  let providerService: ProviderService;
  let providerRepository: any;
  let userRepository: any;

  beforeEach(() => {
    providerService = new ProviderService();
    providerRepository = new ProviderRepository();
    userRepository = new UserRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('createProvider', () => {
    it('should create a new provider', async () => {
      const mockUser = { _id: 'user123', role: 'SERVICE_PROVIDER' };
      const mockProvider = { _id: 'prov123', userId: 'user123', providerCode: 'PROV001' };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(providerRepository, 'findByUserId').mockResolvedValue(null);
      vi.spyOn(providerRepository, 'create').mockResolvedValue(mockProvider);

      const result = await providerService.createProvider({
        userId: 'user123',
        businessName: 'Tech Solutions',
        displayName: 'Tech',
        experienceYears: 5,
      });

      expect(result.providerCode).toBe('PROV001');
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      await expect(
        providerService.createProvider({
          userId: 'user123',
          businessName: 'Tech',
          displayName: 'Tech',
          experienceYears: 5,
        })
      ).rejects.toThrow();
    });

    it('should throw error if user is not SERVICE_PROVIDER', async () => {
      const mockUser = { _id: 'user123', role: 'CLIENT' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);

      await expect(
        providerService.createProvider({
          userId: 'user123',
          businessName: 'Tech',
          displayName: 'Tech',
          experienceYears: 5,
        })
      ).rejects.toThrow();
    });

    it('should throw error if provider already exists', async () => {
      const mockUser = { _id: 'user123', role: 'SERVICE_PROVIDER' };
      const existing = { userId: 'user123' };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(providerRepository, 'findByUserId').mockResolvedValue(existing as any);

      await expect(
        providerService.createProvider({
          userId: 'user123',
          businessName: 'Tech',
          displayName: 'Tech',
          experienceYears: 5,
        })
      ).rejects.toThrow();
    });
  });

  describe('getProviderById', () => {
    it('should get provider by ID', async () => {
      const mockProvider = { _id: 'prov123', businessName: 'Tech' };
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);

      const result = await providerService.getProviderById('prov123');

      expect(result.businessName).toBe('Tech');
    });

    it('should throw error if provider not found', async () => {
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(null);

      await expect(providerService.getProviderById('prov123')).rejects.toThrow();
    });
  });

  describe('getProviderByUserId', () => {
    it('should get provider by user ID', async () => {
      const mockProvider = { userId: 'user123', businessName: 'Tech' };
      vi.spyOn(providerRepository, 'findByUserId').mockResolvedValue(mockProvider);

      const result = await providerService.getProviderByUserId('user123');

      expect(result.businessName).toBe('Tech');
    });

    it('should throw error if provider not found', async () => {
      vi.spyOn(providerRepository, 'findByUserId').mockResolvedValue(null);

      await expect(providerService.getProviderByUserId('user123')).rejects.toThrow();
    });
  });

  describe('listProviders', () => {
    it('should list providers with pagination', async () => {
      const mockProviders = [{ _id: 'prov1' }, { _id: 'prov2' }];
      vi.spyOn(providerRepository, 'findAll').mockResolvedValue({
        providers: mockProviders,
        total: 2,
      });

      const result = await providerService.listProviders(1, 10);

      expect(result.providers).toHaveLength(2);
      expect(result.totalPages).toBe(1);
    });
  });

  describe('searchProviders', () => {
    it('should search providers', async () => {
      const mockProviders = [{ _id: 'prov1', businessName: 'Tech' }];
      vi.spyOn(providerRepository, 'search').mockResolvedValue({
        providers: mockProviders,
        total: 1,
      });

      const result = await providerService.searchProviders('tech', 1, 10);

      expect(result.providers).toHaveLength(1);
    });
  });

  describe('updateProvider', () => {
    it('should update provider', async () => {
      const mockProvider = { _id: 'prov123', businessName: 'Tech' };
      const updated = { ...mockProvider, businessName: 'Updated Tech' };

      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'update').mockResolvedValue(updated);

      const result = await providerService.updateProvider('prov123', { businessName: 'Updated Tech' });

      expect(result.businessName).toBe('Updated Tech');
    });

    it('should throw error if provider not found', async () => {
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(null);

      await expect(
        providerService.updateProvider('prov123', { businessName: 'Updated' })
      ).rejects.toThrow();
    });
  });

  describe('updateStatus', () => {
    it('should update provider status', async () => {
      const mockProvider = { _id: 'prov123', status: 'ACTIVE' };
      const updated = { ...mockProvider, status: 'INACTIVE' };

      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'updateStatus').mockResolvedValue(updated);

      const result = await providerService.updateStatus('prov123', 'INACTIVE');

      expect(result.status).toBe('INACTIVE');
    });
  });

  describe('verifyProvider', () => {
    it('should verify provider', async () => {
      const mockProvider = { _id: 'prov123', verificationStatus: 'PENDING' };
      const updated = { ...mockProvider, verificationStatus: 'VERIFIED', isVerified: true };

      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'updateVerificationStatus').mockResolvedValue(updated);

      const result = await providerService.verifyProvider('prov123', 'VERIFIED');

      expect(result.isVerified).toBe(true);
    });
  });

  describe('updateKycStatus', () => {
    it('should update KYC status', async () => {
      const mockProvider = { _id: 'prov123', kycStatus: 'PENDING' };
      const updated = { ...mockProvider, kycStatus: 'APPROVED' };

      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'updateKycStatus').mockResolvedValue(updated);

      const result = await providerService.updateKycStatus('prov123', 'APPROVED');

      expect(result.kycStatus).toBe('APPROVED');
    });
  });

  describe('deleteProvider', () => {
    it('should soft delete provider', async () => {
      const mockProvider = { _id: 'prov123' };
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'softDelete').mockResolvedValue(undefined);

      await expect(providerService.deleteProvider('prov123')).resolves.toBeUndefined();
    });

    it('should throw error if provider not found', async () => {
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(null);

      await expect(providerService.deleteProvider('prov123')).rejects.toThrow();
    });
  });

  describe('getStatistics', () => {
    it('should get provider statistics', async () => {
      const stats = { total: 10, active: 8, verified: 7, kycApproved: 5, averageRating: 4.5 };
      vi.spyOn(providerRepository, 'getStatistics').mockResolvedValue(stats);

      const result = await providerService.getStatistics();

      expect(result.total).toBe(10);
      expect(result.averageRating).toBe(4.5);
    });
  });

  describe('hasCapacity', () => {
    it('should return true if provider has capacity', async () => {
      const mockProvider = { _id: 'prov123', activeClientCount: 5, clientLimit: 10 };
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'hasCapacity').mockResolvedValue(true);

      const result = await providerService.hasCapacity('prov123');

      expect(result).toBe(true);
    });

    it('should return false if provider has no capacity', async () => {
      const mockProvider = { _id: 'prov123', activeClientCount: 10, clientLimit: 10 };
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'hasCapacity').mockResolvedValue(false);

      const result = await providerService.hasCapacity('prov123');

      expect(result).toBe(false);
    });
  });

  describe('updateRating', () => {
    it('should update provider rating', async () => {
      const mockProvider = { _id: 'prov123', rating: 4 };
      const updated = { ...mockProvider, rating: 4.5 };

      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'updateRating').mockResolvedValue(updated);

      const result = await providerService.updateRating('prov123', 4.5);

      expect(result?.rating).toBe(4.5);
    });

    it('should throw error on invalid rating', async () => {
      await expect(providerService.updateRating('prov123', 6)).rejects.toThrow();
    });
  });

  describe('exportProviders', () => {
    it('should export providers', async () => {
      const mockProviders = [{ _id: 'prov1', businessName: 'Tech' }];
      vi.spyOn(providerRepository, 'findAll').mockResolvedValue({
        providers: mockProviders as any,
        total: 1,
      });

      const result = await providerService.exportProviders();

      expect(result).toHaveLength(1);
    });
  });

  describe('getDashboardSummary', () => {
    it('should get dashboard summary', async () => {
      const mockProvider = { _id: 'prov123', businessName: 'Tech', status: 'ACTIVE' };
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
      vi.spyOn(providerRepository, 'getCapacityStatus').mockResolvedValue({
        clientLimit: 10,
        activeClientCount: 5,
        availableCapacity: 5,
        utilizationPercentage: 50,
      });

      const result = await providerService.getDashboardSummary('prov123');

      expect(result.businessName).toBe('Tech');
      expect(result.capacity).toBeDefined();
    });
  });

  describe('getPublicProfile', () => {
    it('should get public profile of active verified provider', async () => {
      const mockProvider = {
        _id: 'prov123',
        businessName: 'Tech',
        status: 'ACTIVE',
        isVerified: true,
      };
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);

      const result = await providerService.getPublicProfile('prov123');

      expect(result.businessName).toBe('Tech');
    });

    it('should throw error for inactive provider', async () => {
      const mockProvider = {
        _id: 'prov123',
        businessName: 'Tech',
        status: 'INACTIVE',
        isVerified: true,
      };
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);

      await expect(providerService.getPublicProfile('prov123')).rejects.toThrow();
    });
  });
});

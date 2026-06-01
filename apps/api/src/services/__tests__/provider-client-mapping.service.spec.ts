import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import ProviderClientMappingService from '../../services/provider-client-mapping.service.js';
import ProviderClientMappingRepository from '../../database/repositories/ProviderClientMappingRepository.js';
import ProviderRepository from '../../database/repositories/ProviderRepository.js';
import ClientRepository from '../../database/repositories/ClientRepository.js';

vi.mock('../../database/repositories/ProviderClientMappingRepository.js');
vi.mock('../../database/repositories/ProviderRepository.js');
vi.mock('../../database/repositories/ClientRepository.js');

describe('ProviderClientMappingService', () => {
  let service: ProviderClientMappingService;
  let repository: any;
  let providerRepository: any;
  let clientRepository: any;

  const mockProvider = {
    _id: 'prov123',
    providerCode: 'PROV001',
    businessName: 'Test Provider',
  };

  const mockClient = {
    _id: 'cli123',
    clientCode: 'CLI001',
    riskProfile: 'MODERATE',
    investmentExperience: 'BEGINNER',
  };

  const mockMapping = {
    _id: 'map123',
    providerId: 'prov123',
    clientId: 'cli123',
    provider: { code: 'PROV001', name: 'Test Provider' },
    client: { code: 'CLI001', riskProfile: 'MODERATE', investmentExperience: 'BEGINNER' },
    assignmentStatus: 'ACTIVE',
    commissionType: 'PERCENTAGE',
    commissionRate: 2,
  };

  beforeEach(() => {
    service = new ProviderClientMappingService();
    repository = ProviderClientMappingRepository;
    providerRepository = ProviderRepository;
    clientRepository = ClientRepository;

    vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
    vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('assignClientToProvider', () => {
    it('should assign client to provider', async () => {
      vi.spyOn(repository, 'findByProviderAndClient').mockResolvedValue(null);
      vi.spyOn(repository, 'create').mockResolvedValue(mockMapping);

      const result = await service.assignClientToProvider({
        providerId: 'prov123',
        clientId: 'cli123',
        assignedBy: 'user123',
        commissionRate: 2,
      });

      expect(result.assignmentStatus).toBe('ACTIVE');
    });

    it('should throw error if provider not found', async () => {
      vi.spyOn(providerRepository, 'findById').mockResolvedValue(null);

      await expect(
        service.assignClientToProvider({
          providerId: 'invalid',
          clientId: 'cli123',
          assignedBy: 'user123',
        })
      ).rejects.toThrow();
    });

    it('should throw error if client not found', async () => {
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(null);

      await expect(
        service.assignClientToProvider({
          providerId: 'prov123',
          clientId: 'invalid',
          assignedBy: 'user123',
        })
      ).rejects.toThrow();
    });
  });

  describe('getProviderClients', () => {
    it('should get provider clients', async () => {
      vi.spyOn(repository, 'findByProvider').mockResolvedValue({
        data: [mockMapping],
        total: 1,
      });

      const result = await service.getProviderClients('prov123', 1, 10);

      expect(result.mappings).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('getClientProviders', () => {
    it('should get client providers', async () => {
      vi.spyOn(repository, 'getClientProviders').mockResolvedValue({
        data: [mockMapping],
        total: 1,
      });

      const result = await service.getClientProviders('cli123', 1, 10);

      expect(result.mappings).toHaveLength(1);
    });
  });

  describe('updateMappingStatus', () => {
    it('should update mapping status', async () => {
      const updated = { ...mockMapping, assignmentStatus: 'INACTIVE' };
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(updated);

      const result = await service.updateMappingStatus('map123', 'INACTIVE');

      expect(result.assignmentStatus).toBe('INACTIVE');
    });

    it('should throw error for invalid status', async () => {
      await expect(service.updateMappingStatus('map123', 'INVALID')).rejects.toThrow();
    });
  });

  describe('updateCommission', () => {
    it('should update commission', async () => {
      const updated = { ...mockMapping, commissionRate: 3 };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockMapping);
      vi.spyOn(repository, 'updateCommission').mockResolvedValue(updated);

      const result = await service.updateCommission('map123', { commissionRate: 3 });

      expect(result.commissionRate).toBe(3);
    });
  });

  describe('recordTransaction', () => {
    it('should record transaction', async () => {
      const stats = {
        totalTrades: 1,
        totalCommission: 100,
        averageTradeSize: 5000,
        lastTradeAt: new Date(),
      };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockMapping);
      vi.spyOn(repository, 'updateStatistics').mockResolvedValue({ ...mockMapping, statistics: stats });

      const result = await service.recordTransaction('map123', 5000, 100);

      expect(result.statistics.totalTrades).toBe(1);
    });
  });

  describe('listAllMappings', () => {
    it('should list all mappings', async () => {
      vi.spyOn(repository, 'findAll').mockResolvedValue({
        data: [mockMapping],
        total: 1,
      });

      const result = await service.listAllMappings(1, 10);

      expect(result.mappings).toHaveLength(1);
    });
  });

  describe('searchMappings', () => {
    it('should search mappings', async () => {
      vi.spyOn(repository, 'search').mockResolvedValue({
        data: [mockMapping],
        total: 1,
      });

      const result = await service.searchMappings('PROV001', 1, 10);

      expect(result.mappings).toHaveLength(1);
    });
  });

  describe('getStatistics', () => {
    it('should get statistics', async () => {
      const stats = { total: 100, active: 80, inactive: 20 };
      vi.spyOn(repository, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics();

      expect(result.total).toBe(100);
    });
  });

  describe('bulkAssignClients', () => {
    it('should bulk assign clients', async () => {
      vi.spyOn(repository, 'findByProviderAndClient').mockResolvedValue(null);
      vi.spyOn(repository, 'bulkCreateMappings').mockResolvedValue([mockMapping]);

      const result = await service.bulkAssignClients('prov123', ['cli123'], 'user123');

      expect(result).toHaveLength(1);
    });
  });

  describe('validateCommissionStructure', () => {
    it('should validate percentage commission', async () => {
      const result = await service.validateCommissionStructure({
        commissionType: 'PERCENTAGE',
        commissionRate: 50,
      });

      expect(result).toBe(true);
    });

    it('should reject invalid percentage commission', async () => {
      const result = await service.validateCommissionStructure({
        commissionType: 'PERCENTAGE',
        commissionRate: 150,
      });

      expect(result).toBe(false);
    });
  });
});

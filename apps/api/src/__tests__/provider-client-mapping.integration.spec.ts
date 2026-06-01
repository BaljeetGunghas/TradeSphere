import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import ProviderClientMappingService from '../services/provider-client-mapping.service.js';
import ProviderClientMappingRepository from '../database/repositories/ProviderClientMappingRepository.js';
import ProviderRepository from '../database/repositories/ProviderRepository.js';
import ClientRepository from '../database/repositories/ClientRepository.js';

vi.mock('../database/repositories/ProviderClientMappingRepository.js');
vi.mock('../database/repositories/ProviderRepository.js');
vi.mock('../database/repositories/ClientRepository.js');

describe('Provider-Client Mapping Integration Tests', () => {
  let service: ProviderClientMappingService;
  let repository: any;
  let providerRepository: any;
  let clientRepository: any;

  const mockProvider = {
    _id: 'prov123',
    providerCode: 'PROV001',
    businessName: 'Test Provider',
    verificationStatus: 'VERIFIED',
  };

  const mockClient = {
    _id: 'cli123',
    clientCode: 'CLI001',
    riskProfile: 'MODERATE',
    investmentExperience: 'BEGINNER',
    accountStatus: 'ACTIVE',
  };

  const mockMapping = {
    _id: 'map123',
    providerId: 'prov123',
    clientId: 'cli123',
    provider: { code: 'PROV001', name: 'Test Provider' },
    client: { code: 'CLI001', riskProfile: 'MODERATE', investmentExperience: 'BEGINNER' },
    assignmentStatus: 'ACTIVE',
    assignedAt: new Date(),
    commissionType: 'PERCENTAGE',
    commissionRate: 2,
    statistics: {
      totalTrades: 0,
      totalCommission: 0,
      clientProfitLoss: 0,
      averageTradeSize: 0,
    },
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

  describe('Complete Mapping Lifecycle', () => {
    it('should create, retrieve, update, and delete mapping', async () => {
      vi.spyOn(repository, 'findByProviderAndClient').mockResolvedValue(null);
      vi.spyOn(repository, 'create').mockResolvedValue(mockMapping);
      vi.spyOn(repository, 'findById').mockResolvedValue(mockMapping);

      const created = await service.assignClientToProvider({
        providerId: 'prov123',
        clientId: 'cli123',
        assignedBy: 'user123',
        commissionRate: 2,
      });

      expect(created.assignmentStatus).toBe('ACTIVE');

      const retrieved = await service.getMappingById('map123');
      expect(retrieved.clientId).toBe('cli123');

      const updated = { ...mockMapping, assignmentStatus: 'INACTIVE' };
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(updated);

      const result = await service.updateMappingStatus('map123', 'INACTIVE');
      expect(result.assignmentStatus).toBe('INACTIVE');

      vi.spyOn(repository, 'softDelete').mockResolvedValue(undefined);
      await service.unassignClientFromProvider('prov123', 'cli123');
      expect(repository.softDelete).toHaveBeenCalled();
    });
  });

  describe('Commission Management', () => {
    it('should handle percentage commission', async () => {
      const isValid = await service.validateCommissionStructure({
        commissionType: 'PERCENTAGE',
        commissionRate: 2.5,
      });
      expect(isValid).toBe(true);
    });

    it('should handle fixed commission', async () => {
      const isValid = await service.validateCommissionStructure({
        commissionType: 'FIXED',
        commissionFixed: 500,
      });
      expect(isValid).toBe(true);
    });

    it('should handle hybrid commission', async () => {
      const isValid = await service.validateCommissionStructure({
        commissionType: 'HYBRID',
        commissionRate: 1,
        commissionFixed: 100,
      });
      expect(isValid).toBe(true);
    });

    it('should update commission', async () => {
      const updated = { ...mockMapping, commissionRate: 3, commissionType: 'PERCENTAGE' };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockMapping);
      vi.spyOn(repository, 'updateCommission').mockResolvedValue(updated);

      const result = await service.updateCommission('map123', { commissionRate: 3 });
      expect(result.commissionRate).toBe(3);
    });
  });

  describe('Transaction Recording', () => {
    it('should record single trade transaction', async () => {
      const stats = {
        totalTrades: 1,
        totalCommission: 100,
        averageTradeSize: 5000,
        clientProfitLoss: 500,
        lastTradeAt: new Date(),
      };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockMapping);
      vi.spyOn(repository, 'updateStatistics').mockResolvedValue({ ...mockMapping, statistics: stats });

      const result = await service.recordTransaction('map123', 5000, 100);
      expect(result.statistics.totalTrades).toBe(1);
      expect(result.statistics.totalCommission).toBe(100);
    });

    it('should accumulate multiple transactions', async () => {
      const initialStats = {
        totalTrades: 5,
        totalCommission: 500,
        averageTradeSize: 5000,
        clientProfitLoss: 2500,
      };
      const mappingWithStats = { ...mockMapping, statistics: initialStats };
      vi.spyOn(repository, 'findById').mockResolvedValue(mappingWithStats);

      const updated = {
        ...mappingWithStats,
        statistics: {
          ...initialStats,
          totalTrades: 6,
          totalCommission: 600,
        },
      };
      vi.spyOn(repository, 'updateStatistics').mockResolvedValue(updated);

      const result = await service.recordTransaction('map123', 5500, 100);
      expect(result.statistics.totalTrades).toBe(6);
      expect(result.statistics.totalCommission).toBe(600);
    });
  });

  describe('Provider Client Management', () => {
    it('should get all clients of a provider', async () => {
      const clients = [mockMapping];
      vi.spyOn(repository, 'findByProvider').mockResolvedValue({
        data: clients,
        total: 1,
      });

      const result = await service.getProviderClients('prov123', 1, 10);
      expect(result.mappings).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should get provider statistics', async () => {
      const stats = {
        totalClients: 50,
        activeClients: 45,
        totalCommissionEarned: 50000,
        averageClientProfitLoss: 1000,
        totalClientTrades: 5000,
      };
      vi.spyOn(repository, 'getProviderStatistics').mockResolvedValue(stats);

      const result = await service.getProviderStatistics('prov123');
      expect(result.totalClients).toBe(50);
      expect(result.activeClients).toBe(45);
    });
  });

  describe('Client Provider Management', () => {
    it('should get all providers for a client', async () => {
      const providers = [mockMapping];
      vi.spyOn(repository, 'getClientProviders').mockResolvedValue({
        data: providers,
        total: 1,
      });

      const result = await service.getClientProviders('cli123', 1, 10);
      expect(result.mappings).toHaveLength(1);
    });

    it('should get only active provider mappings', async () => {
      const activeMapping = { ...mockMapping, assignmentStatus: 'ACTIVE' };
      vi.spyOn(repository, 'getClientProviders').mockResolvedValue({
        data: [activeMapping],
        total: 1,
      });

      const result = await service.getClientProviders('cli123', 1, 10);
      expect(result.mappings[0].assignmentStatus).toBe('ACTIVE');
    });
  });

  describe('Mapping Status Lifecycle', () => {
    it('should transition from ACTIVE to INACTIVE', async () => {
      const inactive = { ...mockMapping, assignmentStatus: 'INACTIVE' };
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(inactive);

      const result = await service.updateMappingStatus('map123', 'INACTIVE');
      expect(result.assignmentStatus).toBe('INACTIVE');
    });

    it('should transition to SUSPENDED', async () => {
      const suspended = { ...mockMapping, assignmentStatus: 'SUSPENDED' };
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(suspended);

      const result = await service.updateMappingStatus('map123', 'SUSPENDED');
      expect(result.assignmentStatus).toBe('SUSPENDED');
    });

    it('should transition to CLOSED', async () => {
      const closed = { ...mockMapping, assignmentStatus: 'CLOSED' };
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(closed);

      const result = await service.updateMappingStatus('map123', 'CLOSED');
      expect(result.assignmentStatus).toBe('CLOSED');
    });
  });

  describe('Bulk Operations', () => {
    it('should bulk assign multiple clients to provider', async () => {
      const client1 = { _id: 'cli1', clientCode: 'CLI001', riskProfile: 'MODERATE', investmentExperience: 'BEGINNER' };
      const client2 = { _id: 'cli2', clientCode: 'CLI002', riskProfile: 'AGGRESSIVE', investmentExperience: 'EXPERT' };

      vi.spyOn(clientRepository, 'findById').mockImplementation((id) => {
        return Promise.resolve(id === 'cli1' ? client1 : client2);
      });

      vi.spyOn(repository, 'findByProviderAndClient').mockResolvedValue(null);
      vi.spyOn(repository, 'bulkCreateMappings').mockResolvedValue([
        { ...mockMapping, clientId: 'cli1' },
        { ...mockMapping, clientId: 'cli2', _id: 'map2' },
      ]);

      const result = await service.bulkAssignClients('prov123', ['cli1', 'cli2'], 'user123');
      expect(result).toHaveLength(2);
    });
  });

  describe('Search and Filter', () => {
    it('should search mappings by provider code', async () => {
      vi.spyOn(repository, 'search').mockResolvedValue({
        data: [mockMapping],
        total: 1,
      });

      const result = await service.searchMappings('PROV001', 1, 10);
      expect(result.mappings).toHaveLength(1);
    });

    it('should filter by status', async () => {
      const active = [mockMapping];
      vi.spyOn(repository, 'findByStatus').mockResolvedValue({
        data: active,
        total: 1,
      });

      const result = await service.getMappingsByStatus('ACTIVE', 1, 10);
      expect(result.mappings[0].assignmentStatus).toBe('ACTIVE');
    });
  });

  describe('Preferences Management', () => {
    it('should update mapping preferences', async () => {
      const prefs = { communicationPreference: 'EMAIL', reportingFrequency: 'WEEKLY' };
      const updated = { ...mockMapping, preferences: prefs };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockMapping);
      vi.spyOn(repository, 'updatePreferences').mockResolvedValue(updated);

      const result = await service.updatePreferences('map123', prefs);
      expect(result.preferences.communicationPreference).toBe('EMAIL');
    });
  });

  describe('Audit Logging', () => {
    it('should add audit log entry', async () => {
      const withLog = { ...mockMapping, auditLog: [{ action: 'CREATED', performedBy: 'user123', timestamp: new Date() }] };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockMapping);
      vi.spyOn(repository, 'addAuditLog').mockResolvedValue(withLog);

      const result = await service.addAuditLog('map123', 'CREATED', 'user123', {});
      expect(result.auditLog).toHaveLength(1);
    });
  });

  describe('Statistics Aggregation', () => {
    it('should calculate overall statistics', async () => {
      const stats = {
        total: 1000,
        active: 850,
        inactive: 100,
        suspended: 30,
        closed: 20,
        totalCommission: 1000000,
        averageCommissionRate: 2.5,
        totalTrades: 100000,
      };
      vi.spyOn(repository, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics();
      expect(result.total).toBe(1000);
      expect(result.totalCommission).toBe(1000000);
    });
  });

  describe('Export Operations', () => {
    it('should export all mappings', async () => {
      const mappings = [mockMapping];
      vi.spyOn(repository, 'exportMappings').mockResolvedValue(mappings);

      const result = await service.exportMappings();
      expect(result).toHaveLength(1);
    });
  });
});

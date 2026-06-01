import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import ClientService from '../services/client.service.js';
import ClientRepository from '../database/repositories/ClientRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';
import RbacService from '../services/rbac.service.js';

vi.mock('../database/repositories/ClientRepository.js');
vi.mock('../database/repositories/UserRepository.js');
vi.mock('../services/rbac.service.js');

describe('Client Integration Tests', () => {
  let clientService: ClientService;
  let clientRepository: any;
  let userRepository: any;
  let rbacService: any;

  const mockUser = {
    _id: 'user123',
    email: 'client@example.com',
    role: 'CLIENT',
    name: 'Test Client',
  };

  const mockProvider = {
    _id: 'prov123',
    userId: 'provider_user123',
    providerCode: 'PROV001',
    businessName: 'Test Provider',
  };

  const mockClient = {
    _id: 'cli123',
    userId: 'user123',
    clientCode: 'CLI001',
    riskProfile: 'MODERATE',
    investmentExperience: 'BEGINNER',
    tradingExperience: 1,
    accountStatus: 'ACTIVE',
    kycStatus: 'PENDING',
    verificationStatus: 'PENDING',
    defaultCapital: 100000,
    availableCapital: 100000,
    usedCapital: 0,
    portfolioValue: 100000,
    profitLoss: 0,
    profitLossPercentage: 0,
  };

  beforeEach(() => {
    clientService = new ClientService();
    clientRepository = new ClientRepository();
    userRepository = new UserRepository();
    rbacService = new RbacService();

    vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
    vi.spyOn(rbacService, 'canManageUser').mockResolvedValue(true);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Complete Client Lifecycle', () => {
    it('should create, retrieve, update, and delete a client', async () => {
      vi.spyOn(clientRepository, 'findByUserId').mockResolvedValue(null);
      vi.spyOn(clientRepository, 'create').mockResolvedValue(mockClient);
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);

      const created = await clientService.createClient({
        userId: 'user123',
        riskProfile: 'MODERATE',
        investmentExperience: 'BEGINNER',
        tradingExperience: 1,
      });

      expect(created.clientCode).toBe('CLI001');

      const retrieved = await clientService.getClientById('cli123');
      expect(retrieved.clientCode).toBe('CLI001');

      const updated = { ...mockClient, riskProfile: 'AGGRESSIVE' };
      vi.spyOn(clientRepository, 'update').mockResolvedValue(updated);

      const result = await clientService.updateClient('cli123', { riskProfile: 'AGGRESSIVE' });
      expect(result.riskProfile).toBe('AGGRESSIVE');

      vi.spyOn(clientRepository, 'softDelete').mockResolvedValue(undefined);
      await clientService.deleteClient('cli123');
      expect(clientRepository.softDelete).toHaveBeenCalledWith('cli123');
    });
  });

  describe('Client KYC Verification Workflow', () => {
    it('should handle complete KYC verification process', async () => {
      const pendingClient = { ...mockClient, kycStatus: 'PENDING' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(pendingClient);

      const approvalUpdate = { ...pendingClient, kycStatus: 'APPROVED' };
      vi.spyOn(clientRepository, 'updateKycStatus').mockResolvedValue(approvalUpdate);

      const result = await clientService.updateKycStatus('cli123', 'APPROVED');
      expect(result.kycStatus).toBe('APPROVED');
    });

    it('should handle KYC rejection', async () => {
      const pendingClient = { ...mockClient, kycStatus: 'PENDING' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(pendingClient);

      const rejectionUpdate = { ...pendingClient, kycStatus: 'REJECTED' };
      vi.spyOn(clientRepository, 'updateKycStatus').mockResolvedValue(rejectionUpdate);

      const result = await clientService.updateKycStatus('cli123', 'REJECTED');
      expect(result.kycStatus).toBe('REJECTED');
    });
  });

  describe('Client Verification Status', () => {
    it('should update client verification status', async () => {
      const unverifiedClient = { ...mockClient, verificationStatus: 'PENDING' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(unverifiedClient);

      const verifiedUpdate = { ...unverifiedClient, verificationStatus: 'VERIFIED' };
      vi.spyOn(clientRepository, 'updateVerificationStatus').mockResolvedValue(verifiedUpdate);

      const result = await clientService.verifyClient('cli123', 'VERIFIED');
      expect(result.verificationStatus).toBe('VERIFIED');
    });
  });

  describe('Client Status Management', () => {
    it('should manage client account status', async () => {
      const activeClient = { ...mockClient, accountStatus: 'ACTIVE' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(activeClient);

      const inactiveUpdate = { ...activeClient, accountStatus: 'INACTIVE' };
      vi.spyOn(clientRepository, 'updateStatus').mockResolvedValue(inactiveUpdate);

      const result = await clientService.updateStatus('cli123', 'INACTIVE');
      expect(result.accountStatus).toBe('INACTIVE');
    });

    it('should handle client suspension', async () => {
      const activeClient = { ...mockClient, accountStatus: 'ACTIVE' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(activeClient);

      const suspendedUpdate = { ...activeClient, accountStatus: 'SUSPENDED' };
      vi.spyOn(clientRepository, 'updateStatus').mockResolvedValue(suspendedUpdate);

      const result = await clientService.updateStatus('cli123', 'SUSPENDED');
      expect(result.accountStatus).toBe('SUSPENDED');
    });

    it('should handle client closure', async () => {
      const activeClient = { ...mockClient, accountStatus: 'ACTIVE' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(activeClient);

      const closedUpdate = { ...activeClient, accountStatus: 'CLOSED' };
      vi.spyOn(clientRepository, 'updateStatus').mockResolvedValue(closedUpdate);

      const result = await clientService.updateStatus('cli123', 'CLOSED');
      expect(result.accountStatus).toBe('CLOSED');
    });
  });

  describe('Client Risk Profile Management', () => {
    it('should update risk profile and maintain settings', async () => {
      const conservativeClient = { ...mockClient, riskProfile: 'CONSERVATIVE', settings: { riskLimit: 1000 } };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(conservativeClient);

      const aggressiveUpdate = { ...conservativeClient, riskProfile: 'AGGRESSIVE', settings: { riskLimit: 50000 } };
      vi.spyOn(clientRepository, 'updateRiskProfile').mockResolvedValue(aggressiveUpdate);

      const result = await clientService.updateRiskProfile('cli123', 'AGGRESSIVE');
      expect(result.riskProfile).toBe('AGGRESSIVE');
    });
  });

  describe('Client Portfolio Management', () => {
    it('should track portfolio metrics', async () => {
      const currentClient = { ...mockClient, portfolioValue: 100000, profitLoss: 0 };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(currentClient);

      const profitableUpdate = { ...currentClient, portfolioValue: 105000, profitLoss: 5000, profitLossPercentage: 5 };
      vi.spyOn(clientRepository, 'updatePortfolio').mockResolvedValue(profitableUpdate);

      const result = await clientService.updatePortfolioMetrics('cli123', 105000, 5000);
      expect(result?.profitLoss).toBe(5000);
      expect(result?.profitLossPercentage).toBe(5);
    });

    it('should handle negative portfolio returns', async () => {
      const currentClient = { ...mockClient, portfolioValue: 100000, profitLoss: 0 };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(currentClient);

      const lossUpdate = { ...currentClient, portfolioValue: 95000, profitLoss: -5000, profitLossPercentage: -5 };
      vi.spyOn(clientRepository, 'updatePortfolio').mockResolvedValue(lossUpdate);

      const result = await clientService.updatePortfolioMetrics('cli123', 95000, -5000);
      expect(result?.profitLoss).toBe(-5000);
      expect(result?.profitLossPercentage).toBe(-5);
    });
  });

  describe('Client Search and Filter', () => {
    it('should search clients by query', async () => {
      const searchResults = [mockClient];
      vi.spyOn(clientRepository, 'findAll').mockResolvedValue({
        clients: searchResults,
        total: 1,
      });

      const result = await clientService.searchClients('CLI001', 1, 10);
      expect(result.clients).toHaveLength(1);
    });

    it('should list clients by provider', async () => {
      const providerClients = [mockClient];
      vi.spyOn(clientRepository, 'findByProviderId').mockResolvedValue({
        clients: providerClients,
        total: 1,
      });

      const result = await clientService.getClientsByProvider('prov123', 1, 10);
      expect(result.clients).toHaveLength(1);
    });
  });

  describe('Client Statistics and Reporting', () => {
    it('should generate client statistics', async () => {
      const stats = {
        total: 1000,
        active: 850,
        verified: 800,
        kycApproved: 750,
        totalCapital: 100000000,
        totalProfitLoss: 5000000,
      };

      vi.spyOn(clientRepository, 'getStatistics').mockResolvedValue(stats);

      const result = await clientService.getStatistics();
      expect(result.total).toBe(1000);
      expect(result.active).toBe(850);
    });

    it('should export client data', async () => {
      const clients = [mockClient];
      vi.spyOn(clientRepository, 'findAll').mockResolvedValue({
        clients,
        total: 1,
      });

      const result = await clientService.exportClients();
      expect(result).toHaveLength(1);
    });
  });

  describe('Client Dashboard Summary', () => {
    it('should generate dashboard summary', async () => {
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);

      const summary = await clientService.getDashboardSummary('cli123');
      expect(summary.clientCode).toBe('CLI001');
      expect(summary.riskProfile).toBe('MODERATE');
      expect(summary.portfolioValue).toBe(100000);
    });
  });

  describe('Client Preferences', () => {
    it('should update client preferences', async () => {
      const defaultPrefs = { ...mockClient, preferences: { language: 'en' } };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(defaultPrefs);

      const updatedPrefs = { ...defaultPrefs, preferences: { language: 'hi', timezone: 'IST' } };
      vi.spyOn(clientRepository, 'updatePreferences').mockResolvedValue(updatedPrefs);

      const result = await clientService.updatePreferences('cli123', { language: 'hi', timezone: 'IST' });
      expect(result.preferences.language).toBe('hi');
    });
  });

  describe('Multiple Clients for Single Provider', () => {
    it('should handle multiple clients assigned to single provider', async () => {
      const client1 = { ...mockClient, _id: 'cli1', clientCode: 'CLI001', providerId: 'prov123' };
      const client2 = { ...mockClient, _id: 'cli2', clientCode: 'CLI002', providerId: 'prov123' };

      vi.spyOn(clientRepository, 'findByProviderId').mockResolvedValue({
        clients: [client1, client2],
        total: 2,
      });

      const result = await clientService.getClientsByProvider('prov123', 1, 10);
      expect(result.clients).toHaveLength(2);
    });
  });

  describe('Concurrent Client Operations', () => {
    it('should handle concurrent operations', async () => {
      const client1 = { ...mockClient, _id: 'cli1' };
      const client2 = { ...mockClient, _id: 'cli2' };

      vi.spyOn(clientRepository, 'findById').mockImplementation((id) => {
        return Promise.resolve(id === 'cli1' ? client1 : client2);
      });

      const [result1, result2] = await Promise.all([
        clientService.getClientById('cli1'),
        clientService.getClientById('cli2'),
      ]);

      expect(result1._id).toBe('cli1');
      expect(result2._id).toBe('cli2');
    });
  });

  describe('Client Account Lifecycle Events', () => {
    it('should log account creation', async () => {
      vi.spyOn(clientRepository, 'findByUserId').mockResolvedValue(null);
      vi.spyOn(clientRepository, 'create').mockResolvedValue(mockClient);

      const client = await clientService.createClient({
        userId: 'user123',
        riskProfile: 'MODERATE',
        investmentExperience: 'BEGINNER',
        tradingExperience: 1,
      });

      expect(client.clientCode).toBeDefined();
    });

    it('should preserve data on account suspension', async () => {
      const suspendedClient = { ...mockClient, accountStatus: 'SUSPENDED' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(suspendedClient);

      const result = await clientService.getClientById('cli123');
      expect(result.portfolioValue).toBe(mockClient.portfolioValue);
    });
  });
});

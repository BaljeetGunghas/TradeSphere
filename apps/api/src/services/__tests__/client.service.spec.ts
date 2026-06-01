import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import ClientService from '../../services/client.service.js';
import ClientRepository from '../../database/repositories/ClientRepository.js';
import UserRepository from '../../database/repositories/UserRepository.js';

vi.mock('../../database/repositories/ClientRepository.js');
vi.mock('../../database/repositories/UserRepository.js');

describe('ClientService', () => {
  let clientService: ClientService;
  let clientRepository: any;
  let userRepository: any;

  beforeEach(() => {
    clientService = new ClientService();
    clientRepository = new ClientRepository();
    userRepository = new UserRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('createClient', () => {
    it('should create a new client', async () => {
      const mockUser = { _id: 'user123', role: 'CLIENT' };
      const mockClient = { _id: 'cli123', userId: 'user123', clientCode: 'CLI001' };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(clientRepository, 'findByUserId').mockResolvedValue(null);
      vi.spyOn(clientRepository, 'create').mockResolvedValue(mockClient);

      const result = await clientService.createClient({
        userId: 'user123',
        riskProfile: 'MODERATE',
        investmentExperience: 'BEGINNER',
        tradingExperience: 1,
      });

      expect(result.clientCode).toBe('CLI001');
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      await expect(
        clientService.createClient({
          userId: 'user123',
          riskProfile: 'MODERATE',
          investmentExperience: 'BEGINNER',
          tradingExperience: 1,
        })
      ).rejects.toThrow();
    });

    it('should throw error if user is not CLIENT', async () => {
      const mockUser = { _id: 'user123', role: 'SERVICE_PROVIDER' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);

      await expect(
        clientService.createClient({
          userId: 'user123',
          riskProfile: 'MODERATE',
          investmentExperience: 'BEGINNER',
          tradingExperience: 1,
        })
      ).rejects.toThrow();
    });
  });

  describe('getClientById', () => {
    it('should get client by ID', async () => {
      const mockClient = { _id: 'cli123', clientCode: 'CLI001' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);

      const result = await clientService.getClientById('cli123');

      expect(result.clientCode).toBe('CLI001');
    });

    it('should throw error if client not found', async () => {
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(null);

      await expect(clientService.getClientById('cli123')).rejects.toThrow();
    });
  });

  describe('listClients', () => {
    it('should list clients with pagination', async () => {
      const mockClients = [{ _id: 'cli1' }, { _id: 'cli2' }];
      vi.spyOn(clientRepository, 'findAll').mockResolvedValue({
        clients: mockClients,
        total: 2,
      });

      const result = await clientService.listClients(1, 10);

      expect(result.clients).toHaveLength(2);
      expect(result.totalPages).toBe(1);
    });
  });

  describe('updateClient', () => {
    it('should update client', async () => {
      const mockClient = { _id: 'cli123', riskProfile: 'MODERATE' };
      const updated = { ...mockClient, riskProfile: 'AGGRESSIVE' };

      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);
      vi.spyOn(clientRepository, 'update').mockResolvedValue(updated);

      const result = await clientService.updateClient('cli123', { riskProfile: 'AGGRESSIVE' });

      expect(result.riskProfile).toBe('AGGRESSIVE');
    });
  });

  describe('updateRiskProfile', () => {
    it('should update risk profile', async () => {
      const mockClient = { _id: 'cli123', riskProfile: 'MODERATE' };
      const updated = { ...mockClient, riskProfile: 'CONSERVATIVE' };

      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);
      vi.spyOn(clientRepository, 'updateRiskProfile').mockResolvedValue(updated);

      const result = await clientService.updateRiskProfile('cli123', 'CONSERVATIVE');

      expect(result.riskProfile).toBe('CONSERVATIVE');
    });
  });

  describe('updatePortfolioMetrics', () => {
    it('should update portfolio metrics', async () => {
      const mockClient = { _id: 'cli123', availableCapital: 100000 };
      const updated = { ...mockClient, profitLoss: 5000, profitLossPercentage: 5 };

      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);
      vi.spyOn(clientRepository, 'updatePortfolio').mockResolvedValue(updated);

      const result = await clientService.updatePortfolioMetrics('cli123', 105000, 5000);

      expect(result?.profitLoss).toBe(5000);
    });
  });

  describe('deleteClient', () => {
    it('should soft delete client', async () => {
      const mockClient = { _id: 'cli123' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);
      vi.spyOn(clientRepository, 'softDelete').mockResolvedValue(undefined);

      await expect(clientService.deleteClient('cli123')).resolves.toBeUndefined();
    });
  });

  describe('getStatistics', () => {
    it('should get client statistics', async () => {
      const stats = { total: 100, active: 80, verified: 75, kycApproved: 70, totalCapital: 10000000, totalProfitLoss: 500000 };
      vi.spyOn(clientRepository, 'getStatistics').mockResolvedValue(stats);

      const result = await clientService.getStatistics();

      expect(result.total).toBe(100);
    });
  });

  describe('exportClients', () => {
    it('should export clients', async () => {
      const mockClients = [{ _id: 'cli1', clientCode: 'CLI001' }];
      vi.spyOn(clientRepository, 'findAll').mockResolvedValue({
        clients: mockClients as any,
        total: 1,
      });

      const result = await clientService.exportClients();

      expect(result).toHaveLength(1);
    });
  });

  describe('getDashboardSummary', () => {
    it('should get dashboard summary', async () => {
      const mockClient = { _id: 'cli123', clientCode: 'CLI001', riskProfile: 'MODERATE' };
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);

      const result = await clientService.getDashboardSummary('cli123');

      expect(result.clientCode).toBe('CLI001');
    });
  });
});

import { describe, it, expect, beforeEach, vi } from 'vitest';
import PortfolioService from '../portfolio.service.js';
import PortfolioRepository from '../../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../../database/repositories/HoldingRepository.js';
import PositionRepository from '../../database/repositories/PositionRepository.js';

vi.mock('../../database/repositories/PortfolioRepository.js');
vi.mock('../../database/repositories/HoldingRepository.js');
vi.mock('../../database/repositories/PositionRepository.js');

describe('PortfolioService', () => {
  const mockPortfolio = {
    _id: 'port1',
    userId: 'user1',
    clientId: 'client1',
    totalCapital: 100000,
    availableCapital: 50000,
    usedCapital: 50000,
    investedCapital: 50000,
    marketValue: 55000,
    unrealizedPnL: 5000,
    realizedPnL: 0,
    dayPnL: 500,
    totalPnL: 5000,
    totalPnLPercent: 5,
    portfolioReturn: 0.05,
    riskScore: 45,
    status: 'ACTIVE',
    tenantId: 'tenant1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createPortfolio', () => {
    it('should create portfolio', async () => {
      vi.spyOn(PortfolioRepository, 'create').mockResolvedValue(mockPortfolio as any);

      const result = await PortfolioService.createPortfolio('client1', 'user1', 100000, 'tenant1');

      expect(result).toBeDefined();
      expect(result.totalCapital).toBe(100000);
    });
  });

  describe('getPortfolio', () => {
    it('should get portfolio', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);

      const result = await PortfolioService.getPortfolio('port1', 'tenant1');

      expect(result).toBeDefined();
      expect(result._id).toBe('port1');
    });
  });

  describe('getClientPortfolio', () => {
    it('should get client portfolio', async () => {
      vi.spyOn(PortfolioRepository, 'findByClientId').mockResolvedValue(mockPortfolio as any);

      const result = await PortfolioService.getClientPortfolio('client1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.clientId).toBe('client1');
    });
  });

  describe('getPortfolioSummary', () => {
    it('should get portfolio summary', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(HoldingRepository, 'findByPortfolioId').mockResolvedValue([]);
      vi.spyOn(HoldingRepository, 'getHoldingSummary').mockResolvedValue({
        totalHoldings: 5,
        totalInvestedValue: 50000,
        totalMarketValue: 55000,
      });
      vi.spyOn(HoldingRepository, 'getSectorAllocation').mockResolvedValue([]);

      const result = await PortfolioService.getPortfolioSummary('port1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.portfolio).toEqual(mockPortfolio);
    });
  });

  describe('updatePortfolioMetrics', () => {
    it('should update portfolio metrics', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(PositionRepository, 'findByClient').mockResolvedValue([]);
      vi.spyOn(PortfolioRepository, 'updateMetrics').mockResolvedValue({ ...mockPortfolio } as any);

      const result = await PortfolioService.updatePortfolioMetrics('port1', 'tenant1');

      expect(result).toBeDefined();
    });
  });

  describe('getPortfolioStats', () => {
    it('should get portfolio stats', async () => {
      vi.spyOn(PortfolioRepository, 'getPortfolioStats').mockResolvedValue({
        totalPortfolios: 10,
        totalCapital: 1000000,
        averageReturn: 0.05,
      });

      const result = await PortfolioService.getPortfolioStats('tenant1');

      expect(result).toBeDefined();
      expect(result.totalPortfolios).toBe(10);
    });
  });
});

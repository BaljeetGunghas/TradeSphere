import { describe, it, expect, beforeEach, vi } from 'vitest';
import PortfolioService from '../services/portfolio.service.js';
import PnLService from '../services/pnl.service.js';
import RiskService from '../services/risk.service.js';
import PortfolioRepository from '../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../database/repositories/HoldingRepository.js';
import PositionRepository from '../database/repositories/PositionRepository.js';

vi.mock('../database/repositories/PortfolioRepository.js');
vi.mock('../database/repositories/HoldingRepository.js');
vi.mock('../database/repositories/PositionRepository.js');

describe('Portfolio Integration Tests', () => {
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
    realizedPnL: 1000,
    dayPnL: 500,
    totalPnL: 6000,
    totalPnLPercent: 6,
    portfolioReturn: 0.06,
    riskScore: 45,
    status: 'ACTIVE',
    performanceMetrics: {
      sharpeRatio: 1.5,
      sortinoRatio: 2.0,
      beta: 0.8,
      alpha: 0.05,
      maxDrawdown: -10,
      volatility: 12,
    },
    tenantId: 'tenant1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Complete Portfolio Workflow', () => {
    it('should create and manage portfolio', async () => {
      vi.spyOn(PortfolioRepository, 'create').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);

      const created = await PortfolioService.createPortfolio('client1', 'user1', 100000, 'tenant1');
      expect(created).toBeDefined();

      const retrieved = await PortfolioService.getPortfolio(created._id, 'tenant1');
      expect(retrieved._id).toBe(mockPortfolio._id);
    });

    it('should sync portfolio with positions', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(PositionRepository, 'findByClient').mockResolvedValue([]);
      vi.spyOn(PortfolioRepository, 'updateMetrics').mockResolvedValue(mockPortfolio as any);

      const result = await PortfolioService.syncPortfolioWithPositions('port1', 'tenant1');

      expect(result).toBeDefined();
      expect(PortfolioRepository.updateMetrics).toHaveBeenCalled();
    });

    it('should calculate PnL metrics', async () => {
      const pnlSummary = await PnLService.getPnLSummary('client1', 'tenant1');

      expect(pnlSummary).toBeDefined();
      expect(pnlSummary).toHaveProperty('realizedPnL');
      expect(pnlSummary).toHaveProperty('unrealizedPnL');
      expect(pnlSummary).toHaveProperty('totalPnL');
    });

    it('should calculate risk metrics', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(HoldingRepository, 'findByPortfolioId').mockResolvedValue([]);
      vi.spyOn(PositionRepository, 'findByClient').mockResolvedValue([]);

      const riskScore = await RiskService.calculateRiskScore('port1', 'tenant1');

      expect(riskScore).toBeDefined();
      expect(riskScore).toBeGreaterThanOrEqual(0);
      expect(riskScore).toBeLessThanOrEqual(100);
    });

    it('should get comprehensive portfolio summary', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(HoldingRepository, 'findByPortfolioId').mockResolvedValue([]);
      vi.spyOn(HoldingRepository, 'getHoldingSummary').mockResolvedValue({
        totalHoldings: 0,
        totalInvestedValue: 50000,
        totalMarketValue: 55000,
        totalUnrealizedPnL: 5000,
      });
      vi.spyOn(HoldingRepository, 'getSectorAllocation').mockResolvedValue([]);

      const summary = await PortfolioService.getPortfolioSummary('port1', 'tenant1');

      expect(summary).toBeDefined();
      expect(summary.portfolio).toEqual(mockPortfolio);
      expect(summary.totalInvested).toBe(50000);
      expect(summary.totalMarketValue).toBe(55000);
    });

    it('should get risk summary', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(HoldingRepository, 'findByPortfolioId').mockResolvedValue([]);
      vi.spyOn(PositionRepository, 'findByClient').mockResolvedValue([]);
      vi.spyOn(HoldingRepository, 'getSectorAllocation').mockResolvedValue([]);

      const riskSummary = await RiskService.getRiskSummary('port1', 'tenant1');

      expect(riskSummary).toBeDefined();
      expect(riskSummary).toHaveProperty('riskScore');
      expect(riskSummary).toHaveProperty('level');
      expect(riskSummary).toHaveProperty('metrics');
    });

    it('should check risk alerts', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(HoldingRepository, 'findByPortfolioId').mockResolvedValue([]);

      const alerts = await PortfolioService.checkRiskAlerts('port1', 'tenant1');

      expect(alerts).toBeDefined();
      expect(Array.isArray(alerts)).toBe(true);
    });

    it('should get portfolio allocation', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(HoldingRepository, 'findByPortfolioId').mockResolvedValue([]);
      vi.spyOn(HoldingRepository, 'getSectorAllocation').mockResolvedValue([]);

      const allocation = await PortfolioService.getPortfolioAllocation('port1', 'tenant1');

      expect(allocation).toBeDefined();
      expect(allocation).toHaveProperty('byInstrument');
      expect(allocation).toHaveProperty('bySector');
      expect(allocation).toHaveProperty('byExchange');
    });

    it('should get portfolio performance', async () => {
      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(HoldingRepository, 'findByPortfolioId').mockResolvedValue([]);

      const performance = await PortfolioService.getPortfolioPerformance('port1', 'tenant1');

      expect(performance).toBeDefined();
      expect(performance).toHaveProperty('portfolio');
      expect(performance).toHaveProperty('performance');
      expect(performance.performance).toHaveProperty('sharpeRatio');
      expect(performance.performance).toHaveProperty('beta');
    });
  });

  describe('Portfolio Statistics', () => {
    it('should get portfolio stats', async () => {
      vi.spyOn(PortfolioRepository, 'getPortfolioStats').mockResolvedValue({
        totalPortfolios: 100,
        totalCapital: 10000000,
        totalPnL: 500000,
        averageReturn: 0.05,
      });

      const stats = await PortfolioService.getPortfolioStats('tenant1');

      expect(stats).toBeDefined();
      expect(stats.totalPortfolios).toBe(100);
    });

    it('should get top portfolios', async () => {
      vi.spyOn(PortfolioRepository, 'getTopPortfolios').mockResolvedValue([mockPortfolio] as any);

      const topPortfolios = await PortfolioService.getTopPortfolios('tenant1', 5);

      expect(topPortfolios).toHaveLength(1);
      expect(topPortfolios[0]._id).toBe(mockPortfolio._id);
    });
  });
});

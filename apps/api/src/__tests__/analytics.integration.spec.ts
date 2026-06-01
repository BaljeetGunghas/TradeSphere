import { describe, it, expect, beforeEach, vi } from 'vitest';
import AnalyticsService from '../services/analytics.service.js';
import AnalyticsSnapshotRepository from '../database/repositories/AnalyticsSnapshotRepository.js';
import LeaderboardRepository from '../database/repositories/LeaderboardRepository.js';
import PortfolioRepository from '../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../database/repositories/HoldingRepository.js';
import TradeRepository from '../database/repositories/TradeRepository.js';

vi.mock('../database/repositories/AnalyticsSnapshotRepository.js');
vi.mock('../database/repositories/LeaderboardRepository.js');
vi.mock('../database/repositories/PortfolioRepository.js');
vi.mock('../database/repositories/HoldingRepository.js');
vi.mock('../database/repositories/TradeRepository.js');

describe('Analytics Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Complete Analytics Workflow', () => {
    it('should calculate and store analytics snapshot', async () => {
      const snapshotData = {
        period: 'DAILY',
        returnPercentage: 5,
        sharpeRatio: 1.5,
        volatility: 12,
        totalTrades: 25,
        winRate: 60,
        profitFactor: 1.8,
      };

      vi.spyOn(AnalyticsSnapshotRepository, 'create').mockResolvedValue({
        _id: 'snap1',
        clientId: 'client1',
        ...snapshotData,
      } as any);

      const result = await AnalyticsService.createSnapshot('client1', 'tenant1', snapshotData);

      expect(result).toBeDefined();
      expect(result.returnPercentage).toBe(5);
    });

    it('should get comprehensive client analytics', async () => {
      const mockPortfolio = {
        _id: 'port1',
        clientId: 'client1',
        totalCapital: 100000,
        marketValue: 110000,
        totalPnL: 10000,
        totalPnLPercent: 10,
        investedCapital: 100000,
        riskScore: 45,
        tenantId: 'tenant1',
      };

      const mockTrades = {
        data: [
          { _id: 't1', side: 'BUY', quantity: 100, executionPrice: 50, totalValue: 5000 },
          { _id: 't2', side: 'SELL', quantity: 100, executionPrice: 55, totalValue: 5000 },
        ],
        total: 2,
      };

      vi.spyOn(PortfolioRepository, 'findByClientId').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(TradeRepository, 'findByClientId').mockResolvedValue(mockTrades as any);
      vi.spyOn(AnalyticsSnapshotRepository, 'findLatestByClient').mockResolvedValue(null);

      const result = await AnalyticsService.getClientAnalytics('client1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.portfolio).toEqual(mockPortfolio);
      expect(result.trades).toBe(2);
    });

    it('should retrieve portfolio performance metrics', async () => {
      const mockPortfolio = {
        _id: 'port1',
        clientId: 'client1',
        xirr: 25,
        cagr: 20,
        totalPnL: 10000,
        performanceMetrics: {
          sharpeRatio: 1.5,
          sortinoRatio: 2.0,
          volatility: 12,
        },
        tenantId: 'tenant1',
      };

      vi.spyOn(PortfolioRepository, 'findByClientId').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(AnalyticsSnapshotRepository, 'findByDateRange').mockResolvedValue([]);
      vi.spyOn(AnalyticsSnapshotRepository, 'getAggregatedMetrics').mockResolvedValue({
        avgReturn: 5,
        maxReturn: 15,
        minReturn: -5,
      });

      const result = await AnalyticsService.getPerformanceAnalytics('client1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.portfolio).toEqual(mockPortfolio);
      expect(result.metrics).toBeDefined();
    });

    it('should retrieve leaderboard rankings', async () => {
      const mockLeaderboard = [
        { _id: 'lb1', rank: 1, clientId: 'client1', score: 100, returnPercentage: 30 },
        { _id: 'lb2', rank: 2, clientId: 'client2', score: 95, returnPercentage: 28 },
        { _id: 'lb3', rank: 3, clientId: 'client3', score: 90, returnPercentage: 25 },
      ];

      vi.spyOn(LeaderboardRepository, 'getTopRanks').mockResolvedValue(mockLeaderboard as any);

      const result = await AnalyticsService.getLeaderboard('CLIENT_RETURNS', 'MONTHLY', 'tenant1', 10);

      expect(result).toHaveLength(3);
      expect(result[0].rank).toBe(1);
      expect(result[1].rank).toBe(2);
    });

    it('should get sector allocation analytics', async () => {
      const mockSectorAllocation = [
        { _id: 'IT', value: 50000, pnl: 5000, count: 10 },
        { _id: 'Banking', value: 30000, pnl: 2000, count: 5 },
      ];

      vi.spyOn(HoldingRepository, 'getSectorAllocation').mockResolvedValue(mockSectorAllocation as any);

      const result = await AnalyticsService.getSectorAnalytics('client1', 'tenant1');

      expect(result).toHaveLength(2);
      expect(result[0]._id).toBe('IT');
    });

    it('should compare period performance', async () => {
      const mockSnapshots1 = [
        { _id: 's1', returnPercentage: 5, date: new Date() },
        { _id: 's2', returnPercentage: 6, date: new Date() },
      ];

      const mockSnapshots2 = [
        { _id: 's3', returnPercentage: 3, date: new Date() },
        { _id: 's4', returnPercentage: 4, date: new Date() },
      ];

      vi.spyOn(AnalyticsSnapshotRepository, 'findByDateRange')
        .mockResolvedValueOnce(mockSnapshots1 as any)
        .mockResolvedValueOnce(mockSnapshots2 as any);

      const result = await AnalyticsService.comparePeriodPerformance('client1', 'tenant1', '30', '60');

      expect(result).toBeDefined();
      expect(result.improvement).toBeDefined();
    });

    it('should get trade analytics', async () => {
      const mockTrades = {
        data: [
          { _id: 't1', side: 'BUY', quantity: 100, executionPrice: 50, totalValue: 5000 },
          { _id: 't2', side: 'SELL', quantity: 100, executionPrice: 55, totalValue: 5500 },
        ],
        total: 2,
      };

      vi.spyOn(TradeRepository, 'findByClientId').mockResolvedValue(mockTrades as any);
      vi.spyOn(TradeRepository, 'findTodayTrades').mockResolvedValue([]);
      vi.spyOn(TradeRepository, 'getTradeSummary').mockResolvedValue({
        buyTrades: 1,
        sellTrades: 1,
      });

      const result = await AnalyticsService.getTradeAnalytics('client1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.totalTrades).toBe(2);
      expect(result.summary).toBeDefined();
    });

    it('should get provider analytics', async () => {
      const mockPortfolios = {
        data: [
          {
            _id: 'p1',
            totalCapital: 100000,
            marketValue: 110000,
            totalPnL: 10000,
          },
          {
            _id: 'p2',
            totalCapital: 50000,
            marketValue: 52000,
            totalPnL: 2000,
          },
        ],
        total: 2,
      };

      vi.spyOn(PortfolioRepository, 'findByProviderId').mockResolvedValue(mockPortfolios as any);

      const result = await AnalyticsService.getProviderAnalytics('provider1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.totalClients).toBe(2);
      expect(result.totalCapital).toBe(150000);
      expect(result.totalPnL).toBe(12000);
    });
  });

  describe('Leaderboard Management', () => {
    it('should get client leaderboard position with surrounding ranks', async () => {
      const mockRank = {
        _id: 'lb1',
        clientId: 'client1',
        rank: 5,
        score: 85,
        returnPercentage: 15,
      };

      const mockAround = [
        { rank: 3, score: 95 },
        { rank: 4, score: 90 },
        mockRank,
        { rank: 6, score: 80 },
        { rank: 7, score: 75 },
      ];

      vi.spyOn(LeaderboardRepository, 'findClientRank').mockResolvedValue(mockRank as any);
      vi.spyOn(LeaderboardRepository, 'getRankAroundClient').mockResolvedValue(mockAround as any);

      const result = await AnalyticsService.getClientLeaderboardPosition('client1', 'CLIENT_RETURNS', 'MONTHLY', 'tenant1');

      expect(result.rank).toEqual(mockRank);
      expect(result.around).toHaveLength(5);
    });
  });
});

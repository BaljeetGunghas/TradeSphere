import { describe, it, expect, beforeEach, vi } from 'vitest';
import AnalyticsService from '../analytics.service.js';
import AnalyticsSnapshotRepository from '../../database/repositories/AnalyticsSnapshotRepository.js';
import LeaderboardRepository from '../../database/repositories/LeaderboardRepository.js';
import PortfolioRepository from '../../database/repositories/PortfolioRepository.js';
import TradeRepository from '../../database/repositories/TradeRepository.js';

vi.mock('../../database/repositories/AnalyticsSnapshotRepository.js');
vi.mock('../../database/repositories/LeaderboardRepository.js');
vi.mock('../../database/repositories/PortfolioRepository.js');
vi.mock('../../database/repositories/TradeRepository.js');

describe('AnalyticsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createSnapshot', () => {
    it('should create analytics snapshot', async () => {
      const mockSnapshot = {
        _id: 'snap1',
        clientId: 'client1',
        date: new Date(),
        period: 'DAILY',
        returnPercentage: 5,
        sharpeRatio: 1.5,
        tenantId: 'tenant1',
      };

      vi.spyOn(AnalyticsSnapshotRepository, 'create').mockResolvedValue(mockSnapshot as any);

      const result = await AnalyticsService.createSnapshot('client1', 'tenant1', {
        period: 'DAILY',
        returnPercentage: 5,
        sharpeRatio: 1.5,
      });

      expect(result).toBeDefined();
      expect(result.returnPercentage).toBe(5);
    });
  });

  describe('getClientAnalytics', () => {
    it('should get client analytics', async () => {
      const mockPortfolio = {
        _id: 'port1',
        clientId: 'client1',
        totalCapital: 100000,
        marketValue: 110000,
        totalPnL: 10000,
        totalPnLPercent: 10,
        riskScore: 45,
        tenantId: 'tenant1',
      };

      vi.spyOn(PortfolioRepository, 'findByClientId').mockResolvedValue(mockPortfolio as any);
      vi.spyOn(TradeRepository, 'findByClientId').mockResolvedValue({
        data: [],
        total: 0,
      } as any);

      const result = await AnalyticsService.getClientAnalytics('client1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.portfolio).toBeDefined();
    });
  });

  describe('getPortfolioAnalytics', () => {
    it('should get portfolio analytics', async () => {
      const mockPortfolio = {
        _id: 'port1',
        clientId: 'client1',
        totalPnL: 10000,
        tenantId: 'tenant1',
      };

      vi.spyOn(PortfolioRepository, 'findById').mockResolvedValue(mockPortfolio as any);

      const result = await AnalyticsService.getPortfolioAnalytics('port1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.portfolio).toBeDefined();
    });
  });

  describe('getLeaderboard', () => {
    it('should get leaderboard', async () => {
      const mockLeaderboard = [
        {
          _id: 'lb1',
          rank: 1,
          clientId: 'client1',
          score: 100,
          returnPercentage: 20,
        },
      ];

      vi.spyOn(LeaderboardRepository, 'getTopRanks').mockResolvedValue(mockLeaderboard as any);

      const result = await AnalyticsService.getLeaderboard('CLIENT_RETURNS', 'MONTHLY', 'tenant1');

      expect(result).toHaveLength(1);
      expect(result[0].rank).toBe(1);
    });
  });

  describe('getClientLeaderboardPosition', () => {
    it('should get client leaderboard position', async () => {
      const mockRank = {
        _id: 'lb1',
        clientId: 'client1',
        rank: 5,
        score: 85,
      };

      vi.spyOn(LeaderboardRepository, 'findClientRank').mockResolvedValue(mockRank as any);
      vi.spyOn(LeaderboardRepository, 'getRankAroundClient').mockResolvedValue([mockRank] as any);

      const result = await AnalyticsService.getClientLeaderboardPosition('client1', 'CLIENT_RETURNS', 'MONTHLY', 'tenant1');

      expect(result).toBeDefined();
      expect(result.rank).toBeDefined();
      expect(result.around).toBeDefined();
    });
  });
});

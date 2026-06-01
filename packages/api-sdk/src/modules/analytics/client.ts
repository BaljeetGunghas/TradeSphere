import { TradeSphereClient } from '../../client';
import {
  Leaderboard,
  LeaderboardRequest,
  LeaderboardResponse,
  PerformanceMetrics,
  PortfolioAnalytics,
  UserAnalytics,
  CompetitionAnalytics,
  AnalyticsComparison,
} from './types';

export class AnalyticsModule {
  constructor(private client: TradeSphereClient) {}

  async getLeaderboard(request: LeaderboardRequest): Promise<LeaderboardResponse> {
    const params = {
      period: request.period,
      ...(request.limit && { limit: request.limit }),
      ...(request.offset && { offset: request.offset }),
    };
    return this.client.get('/analytics/leaderboard', { params });
  }

  async getGlobalLeaderboard(period: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL'): Promise<Leaderboard[]> {
    const response = await this.client.get<LeaderboardResponse>('/analytics/leaderboard/global', {
      params: { period },
    });
    return response.leaderboard;
  }

  async getUserRank(period: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL'): Promise<{
    rank: number;
    totalParticipants: number;
    percentile: number;
  }> {
    return this.client.get('/analytics/user-rank', { params: { period } });
  }

  async getPortfolioAnalytics(
    portfolioId: string,
    period?: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL'
  ): Promise<PortfolioAnalytics> {
    const params = {
      ...(period && { period }),
    };
    return this.client.get(`/analytics/portfolios/${portfolioId}`, { params });
  }

  async getPortfolioMetrics(portfolioId: string): Promise<PerformanceMetrics> {
    return this.client.get(`/analytics/portfolios/${portfolioId}/metrics`);
  }

  async getUserAnalytics(userId?: string): Promise<UserAnalytics> {
    if (userId) {
      return this.client.get(`/analytics/users/${userId}`);
    }
    return this.client.get('/analytics/user');
  }

  async getCompetitionAnalytics(competitionId: string): Promise<CompetitionAnalytics> {
    return this.client.get(`/analytics/competitions/${competitionId}`);
  }

  async comparePortfolios(portfolio1Id: string, portfolio2Id: string): Promise<AnalyticsComparison> {
    return this.client.post('/analytics/compare', {
      portfolio1Id,
      portfolio2Id,
    });
  }

  async getPortfolioDistribution(portfolioId: string): Promise<{
    byAssetType: Array<{ type: string; value: number; percent: number }>;
    bySector: Array<{ sector: string; value: number; percent: number }>;
    byRisk: Array<{ riskLevel: string; value: number; percent: number }>;
  }> {
    return this.client.get(`/analytics/portfolios/${portfolioId}/distribution`);
  }

  async getReturnAnalysis(portfolioId: string): Promise<{
    daily: number[];
    weekly: number[];
    monthly: number[];
    cumulativeReturn: number[];
    dates: string[];
  }> {
    return this.client.get(`/analytics/portfolios/${portfolioId}/returns`);
  }

  async getRiskMetrics(portfolioId: string): Promise<{
    standardDeviation: number;
    beta: number;
    correlation: number;
    downside: number;
    maxDrawdown: number;
    valueAtRisk: number;
  }> {
    return this.client.get(`/analytics/portfolios/${portfolioId}/risk`);
  }

  async getTradingInsights(portfolioId: string): Promise<{
    averageTradeSize: number;
    averageHoldingPeriod: number;
    tradeSuccessRate: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    expecancy: number;
  }> {
    return this.client.get(`/analytics/portfolios/${portfolioId}/trading-insights`);
  }
}

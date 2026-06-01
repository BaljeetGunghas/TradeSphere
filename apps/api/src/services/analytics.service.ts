import { v4 as uuidv4 } from 'uuid';
import AnalyticsSnapshotRepository from '../database/repositories/AnalyticsSnapshotRepository.js';
import LeaderboardRepository from '../database/repositories/LeaderboardRepository.js';
import PortfolioRepository from '../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../database/repositories/HoldingRepository.js';
import TradeRepository from '../database/repositories/TradeRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('AnalyticsService');

export default class AnalyticsService {
  static async createSnapshot(clientId: string, tenantId: string, snapshotData: any): Promise<any> {
    try {
      return await AnalyticsSnapshotRepository.create({
        _id: uuidv4(),
        clientId,
        date: new Date(),
        period: snapshotData.period || 'DAILY',
        ...snapshotData,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to create snapshot', error);
      throw error;
    }
  }

  static async getClientAnalytics(clientId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findByClientId(clientId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const holdings = await HoldingRepository.findByPortfolioId(portfolio._id, tenantId);
      const trades = await TradeRepository.findByClientId(clientId, tenantId, 1, 10000);
      const snapshot = await AnalyticsSnapshotRepository.findLatestByClient(clientId, tenantId);

      let winningTrades = 0;
      let losingTrades = 0;
      let totalProfit = 0;
      let totalLoss = 0;

      trades.data.forEach(t => {
        if (t.side === 'SELL') {
          const pnl = (t.executionPrice * t.quantity) - t.totalValue;
          if (pnl > 0) {
            winningTrades++;
            totalProfit += pnl;
          } else {
            losingTrades++;
            totalLoss += Math.abs(pnl);
          }
        }
      });

      const winRate = trades.data.length > 0 ? (winningTrades / trades.data.length) * 100 : 0;
      const profitFactor = totalLoss > 0 ? totalProfit / totalLoss : totalProfit > 0 ? 100 : 0;

      return {
        portfolio,
        holdings: holdings.length,
        totalInvested: portfolio.investedCapital,
        marketValue: portfolio.marketValue,
        totalPnL: portfolio.totalPnL,
        returnPercentage: portfolio.totalPnLPercent,
        trades: trades.data.length,
        winRate,
        profitFactor,
        snapshot,
      };
    } catch (error) {
      logger.error('Failed to get client analytics', error);
      throw error;
    }
  }

  static async getProviderAnalytics(providerId: string, tenantId: string): Promise<any> {
    try {
      const portfolios = await PortfolioRepository.findByProviderId(providerId, tenantId, 1, 1000);

      let totalCapital = 0;
      let totalMarketValue = 0;
      let totalPnL = 0;
      let totalClients = portfolios.data.length;

      portfolios.data.forEach(p => {
        totalCapital += p.totalCapital;
        totalMarketValue += p.marketValue;
        totalPnL += p.totalPnL;
      });

      const avgReturn = totalCapital > 0 ? (totalPnL / totalCapital) * 100 : 0;
      const avgPerPortfolio = totalClients > 0 ? totalPnL / totalClients : 0;

      return {
        totalClients,
        totalCapital,
        totalMarketValue,
        totalPnL,
        avgReturn,
        avgPerPortfolio,
        portfolios: portfolios.data.slice(0, 10),
      };
    } catch (error) {
      logger.error('Failed to get provider analytics', error);
      throw error;
    }
  }

  static async getPortfolioAnalytics(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);
      const snapshot = await AnalyticsSnapshotRepository.findLatestByClient(portfolio.clientId, tenantId);

      const sectorAllocation = await HoldingRepository.getSectorAllocation(portfolio.clientId, tenantId);
      const topGainers = await HoldingRepository.findTopGainers(portfolio.clientId, tenantId, 5);
      const topLosers = await HoldingRepository.findTopLosers(portfolio.clientId, tenantId, 5);

      return {
        portfolio,
        holdings: holdings.length,
        sectorAllocation,
        topGainers,
        topLosers,
        metrics: snapshot,
      };
    } catch (error) {
      logger.error('Failed to get portfolio analytics', error);
      throw error;
    }
  }

  static async getTradeAnalytics(clientId: string, tenantId: string): Promise<any> {
    try {
      const trades = await TradeRepository.findByClientId(clientId, tenantId, 1, 10000);
      const todayTrades = await TradeRepository.findTodayTrades(clientId, tenantId);

      let buyTrades = 0;
      let sellTrades = 0;
      let totalVolume = 0;
      let avgPrice = 0;

      trades.data.forEach(t => {
        if (t.side === 'BUY') {
          buyTrades++;
        } else {
          sellTrades++;
        }
        totalVolume += t.quantity;
        avgPrice += t.executionPrice;
      });

      avgPrice = trades.data.length > 0 ? avgPrice / trades.data.length : 0;

      const summary = await TradeRepository.getTradeSummary(clientId, tenantId);

      return {
        totalTrades: trades.data.length,
        todayTrades: todayTrades.length,
        buyTrades,
        sellTrades,
        totalVolume,
        avgPrice,
        summary,
      };
    } catch (error) {
      logger.error('Failed to get trade analytics', error);
      throw error;
    }
  }

  static async getPerformanceAnalytics(clientId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findByClientId(clientId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const snapshots = await AnalyticsSnapshotRepository.findByDateRange(
        clientId,
        tenantId,
        new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        new Date()
      );

      const metrics = await AnalyticsSnapshotRepository.getAggregatedMetrics(clientId, tenantId);

      return {
        portfolio,
        metrics,
        snapshots: snapshots.slice(0, 30),
        trend: {
          xirr: portfolio.xirr,
          cagr: portfolio.cagr,
          sharpeRatio: portfolio.performanceMetrics?.sharpeRatio || 0,
          sortinoRatio: portfolio.performanceMetrics?.sortinoRatio || 0,
          volatility: portfolio.performanceMetrics?.volatility || 0,
        },
      };
    } catch (error) {
      logger.error('Failed to get performance analytics', error);
      throw error;
    }
  }

  static async getRiskAnalytics(clientId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findByClientId(clientId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const snapshots = await AnalyticsSnapshotRepository.findByDateRange(
        clientId,
        tenantId,
        new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        new Date()
      );

      const maxDrawdowns = snapshots.map(s => s.maxDrawdown);
      const avgDrawdown = maxDrawdowns.reduce((a, b) => a + b, 0) / maxDrawdowns.length;

      return {
        riskScore: portfolio.riskScore,
        maxDrawdown: portfolio.performanceMetrics?.maxDrawdown || 0,
        avgDrawdown,
        volatility: portfolio.performanceMetrics?.volatility || 0,
        beta: portfolio.performanceMetrics?.beta || 0,
        sharpeRatio: portfolio.performanceMetrics?.sharpeRatio || 0,
      };
    } catch (error) {
      logger.error('Failed to get risk analytics', error);
      throw error;
    }
  }

  static async getSectorAnalytics(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await HoldingRepository.getSectorAllocation(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get sector analytics', error);
      throw error;
    }
  }

  static async getLeaderboard(type: string, period: string, tenantId: string, limit: number = 50): Promise<any[]> {
    try {
      return await LeaderboardRepository.getTopRanks(type, period, tenantId, limit);
    } catch (error) {
      logger.error('Failed to get leaderboard', error);
      throw error;
    }
  }

  static async getClientLeaderboardPosition(clientId: string, type: string, period: string, tenantId: string): Promise<any> {
    try {
      const rank = await LeaderboardRepository.findClientRank(clientId, type, period, tenantId);
      if (!rank) throw new Error('Client not ranked');

      const around = await LeaderboardRepository.getRankAroundClient(clientId, type, period, tenantId, 3);

      return {
        rank,
        around,
      };
    } catch (error) {
      logger.error('Failed to get client leaderboard position', error);
      throw error;
    }
  }

  static async getSnapshotsHistory(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<any> {
    try {
      return await AnalyticsSnapshotRepository.findByClientId(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get snapshots history', error);
      throw error;
    }
  }

  static async comparePeriodPerformance(clientId: string, tenantId: string, period1: string, period2: string): Promise<any> {
    try {
      const snap1 = await AnalyticsSnapshotRepository.findByDateRange(
        clientId,
        tenantId,
        new Date(Date.now() - parseInt(period1) * 24 * 60 * 60 * 1000),
        new Date()
      );

      const snap2 = await AnalyticsSnapshotRepository.findByDateRange(
        clientId,
        tenantId,
        new Date(Date.now() - parseInt(period2) * 24 * 60 * 60 * 1000),
        new Date(Date.now() - parseInt(period1) * 24 * 60 * 60 * 1000)
      );

      const avg1 = snap1.length > 0 ? snap1.reduce((sum, s) => sum + s.returnPercentage, 0) / snap1.length : 0;
      const avg2 = snap2.length > 0 ? snap2.reduce((sum, s) => sum + s.returnPercentage, 0) / snap2.length : 0;

      return {
        period1: { label: period1, avgReturn: avg1, records: snap1.length },
        period2: { label: period2, avgReturn: avg2, records: snap2.length },
        improvement: avg1 - avg2,
      };
    } catch (error) {
      logger.error('Failed to compare periods', error);
      throw error;
    }
  }
}

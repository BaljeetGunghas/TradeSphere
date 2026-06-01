import { v4 as uuidv4 } from 'uuid';
import PortfolioRepository from '../database/repositories/PortfolioRepository.js';
import HoldingRepository from '../database/repositories/HoldingRepository.js';
import PositionRepository from '../database/repositories/PositionRepository.js';
import TradeRepository from '../database/repositories/TradeRepository.js';
import PnLTimelineRepository from '../database/repositories/PnLTimelineRepository.js';
import RiskAlertRepository from '../database/repositories/RiskAlertRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('PortfolioService');

export default class PortfolioService {
  static async createPortfolio(clientId: string, userId: string, totalCapital: number, tenantId: string, providerId?: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.create({
        _id: uuidv4(),
        userId,
        clientId,
        providerId,
        totalCapital,
        availableCapital: totalCapital,
        usedCapital: 0,
        investedCapital: 0,
        marketValue: 0,
        unrealizedPnL: 0,
        realizedPnL: 0,
        dayPnL: 0,
        totalPnL: 0,
        totalPnLPercent: 0,
        portfolioReturn: 0,
        status: 'ACTIVE',
        tenantId,
      });

      return portfolio;
    } catch (error) {
      logger.error('Failed to create portfolio', error);
      throw error;
    }
  }

  static async getPortfolio(id: string, tenantId: string): Promise<any> {
    try {
      return await PortfolioRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get portfolio', error);
      throw error;
    }
  }

  static async getClientPortfolio(clientId: string, tenantId: string): Promise<any> {
    try {
      return await PortfolioRepository.findByClientId(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get client portfolio', error);
      throw error;
    }
  }

  static async listProviderPortfolios(providerId: string, tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await PortfolioRepository.findByProviderId(providerId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list provider portfolios', error);
      throw error;
    }
  }

  static async updatePortfolioMetrics(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const positions = await PositionRepository.findByClient((await PortfolioRepository.findById(portfolioId, tenantId))?.clientId, tenantId);

      let totalMarketValue = 0;
      let totalInvestedValue = 0;
      let totalUnrealizedPnL = 0;

      positions.forEach(p => {
        totalMarketValue += p.marketValue || 0;
        totalInvestedValue += p.buyValue || 0;
        totalUnrealizedPnL += p.pnl || 0;
      });

      const trades = await TradeRepository.findByClientId((await PortfolioRepository.findById(portfolioId, tenantId))?.clientId, tenantId, 1, 10000);
      const realizedPnL = trades.data.reduce((sum, t) => sum + (t.side === 'SELL' ? t.executionPrice * t.quantity : 0), 0);

      const totalPnL = totalUnrealizedPnL + realizedPnL;
      const totalPnLPercent = totalInvestedValue > 0 ? (totalPnL / totalInvestedValue) * 100 : 0;
      const usedCapital = totalInvestedValue;

      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const availableCapital = portfolio.totalCapital - usedCapital;

      return await PortfolioRepository.updateMetrics(portfolioId, tenantId, {
        marketValue: totalMarketValue,
        unrealizedPnL: totalUnrealizedPnL,
        realizedPnL,
        dayPnL: totalUnrealizedPnL,
        totalPnL,
        totalPnLPercent,
        usedCapital,
        investedCapital: totalInvestedValue,
        availableCapital,
        portfolioReturn: (totalMarketValue - portfolio.totalCapital) / portfolio.totalCapital,
      });
    } catch (error) {
      logger.error('Failed to update portfolio metrics', error);
      throw error;
    }
  }

  static async getPortfolioSummary(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);
      const holdingSummary = await HoldingRepository.getHoldingSummary(portfolio.clientId, tenantId);
      const sectorAllocation = await HoldingRepository.getSectorAllocation(portfolio.clientId, tenantId);

      return {
        portfolio,
        holdings: holdings.length,
        totalInvested: holdingSummary.totalInvestedValue,
        totalMarketValue: holdingSummary.totalMarketValue,
        totalPnL: portfolio.totalPnL,
        pnlPercent: portfolio.totalPnLPercent,
        sectorAllocation,
        summary: holdingSummary,
      };
    } catch (error) {
      logger.error('Failed to get portfolio summary', error);
      throw error;
    }
  }

  static async getPortfolioPerformance(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const pnlTimelines = await PnLTimelineRepository.findByPortfolioId(portfolioId, tenantId);

      return {
        portfolio,
        performance: {
          xirr: portfolio.xirr,
          cagr: portfolio.cagr,
          totalReturn: portfolio.portfolioReturn,
          sharpeRatio: portfolio.performanceMetrics?.sharpeRatio || 0,
          sortinoRatio: portfolio.performanceMetrics?.sortinoRatio || 0,
          beta: portfolio.performanceMetrics?.beta || 0,
          alpha: portfolio.performanceMetrics?.alpha || 0,
          maxDrawdown: portfolio.performanceMetrics?.maxDrawdown || 0,
          volatility: portfolio.performanceMetrics?.volatility || 0,
        },
        pnlHistory: pnlTimelines.slice(0, 30),
      };
    } catch (error) {
      logger.error('Failed to get portfolio performance', error);
      throw error;
    }
  }

  static async getPortfolioAllocation(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);
      const sectorAllocation = await HoldingRepository.getSectorAllocation(portfolio.clientId, tenantId);

      const instrumentAllocation = holdings.map(h => ({
        symbol: h.symbol,
        weightage: h.weightage,
        marketValue: h.marketValue,
        pnl: h.unrealizedPnL,
      }));

      return {
        byInstrument: instrumentAllocation,
        bySector: sectorAllocation,
        byExchange: holdings.reduce((acc: any, h) => {
          const existing = acc.find((a: any) => a.exchange === h.exchange);
          if (existing) {
            existing.value += h.marketValue;
          } else {
            acc.push({ exchange: h.exchange, value: h.marketValue, count: 1 });
          }
          return acc;
        }, []),
      };
    } catch (error) {
      logger.error('Failed to get portfolio allocation', error);
      throw error;
    }
  }

  static async syncPortfolioWithPositions(portfolioId: string, tenantId: string): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const positions = await PositionRepository.findByClient(portfolio.clientId, tenantId);

      for (const position of positions) {
        const existing = await HoldingRepository.findBySymbol(portfolio.clientId, position.symbol, position.exchange, tenantId);

        if (existing) {
          await HoldingRepository.update(existing._id, tenantId, {
            quantity: position.netQuantity,
            averagePrice: position.averageBuyPrice,
            marketPrice: position.lastPrice,
            marketValue: position.marketValue,
            investedValue: position.buyValue,
            unrealizedPnL: position.pnl,
            dayPnL: position.pnl,
            lastUpdatedAt: new Date(),
          });
        } else {
          await HoldingRepository.create({
            _id: uuidv4(),
            portfolioId,
            clientId: portfolio.clientId,
            instrumentId: position._id,
            symbol: position.symbol,
            exchange: position.exchange,
            quantity: position.netQuantity,
            averagePrice: position.averageBuyPrice,
            marketPrice: position.lastPrice,
            marketValue: position.marketValue,
            investedValue: position.buyValue,
            unrealizedPnL: position.pnl,
            realizedPnL: 0,
            dayPnL: position.pnl,
            weightage: 0,
            positionType: position.netQuantity > 0 ? 'LONG' : 'SHORT',
            tenantId,
          });
        }
      }

      return await this.updatePortfolioMetrics(portfolioId, tenantId);
    } catch (error) {
      logger.error('Failed to sync portfolio with positions', error);
      throw error;
    }
  }

  static async recordPnLTimeline(portfolioId: string, clientId: string, tenantId: string, period: string = 'DAILY'): Promise<any> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);
      const pnlData: any = {
        _id: uuidv4(),
        portfolioId,
        clientId,
        date: new Date(),
        period,
        realizedPnL: portfolio.realizedPnL,
        unrealizedPnL: portfolio.unrealizedPnL,
        dayPnL: portfolio.dayPnL,
        totalPnL: portfolio.totalPnL,
        totalPnLPercent: portfolio.totalPnLPercent,
        portfolioValue: portfolio.marketValue,
        capitalInvested: portfolio.investedCapital,
        tenantId,
      };

      if (holdings.length > 0) {
        pnlData.attribution = {
          bySymbol: holdings.map(h => ({ symbol: h.symbol, pnl: h.unrealizedPnL })),
          bySector: await HoldingRepository.getSectorAllocation(clientId, tenantId),
        };
      }

      return await PnLTimelineRepository.create(pnlData);
    } catch (error) {
      logger.error('Failed to record PnL timeline', error);
      throw error;
    }
  }

  static async getPortfolioHistory(portfolioId: string, tenantId: string, days: number = 30): Promise<any> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const pnlTimelines = await PnLTimelineRepository.findByDateRange(portfolio.clientId, tenantId, startDate, new Date());

      return pnlTimelines;
    } catch (error) {
      logger.error('Failed to get portfolio history', error);
      throw error;
    }
  }

  static async checkRiskAlerts(portfolioId: string, tenantId: string): Promise<any[]> {
    try {
      const portfolio = await PortfolioRepository.findById(portfolioId, tenantId);
      if (!portfolio) throw new Error('Portfolio not found');

      const alerts: any[] = [];

      if (portfolio.riskScore > 70) {
        alerts.push({
          alertType: 'HIGH_RISK',
          severity: portfolio.riskScore > 85 ? 'CRITICAL' : 'HIGH',
          message: `Portfolio risk score is ${portfolio.riskScore}`,
          metric: 'Risk Score',
          currentValue: portfolio.riskScore,
          threshold: portfolio.riskScore > 85 ? 85 : 70,
        });
      }

      const holdings = await HoldingRepository.findByPortfolioId(portfolioId, tenantId);
      const maxWeightage = Math.max(...holdings.map(h => h.weightage));

      if (maxWeightage > 30) {
        alerts.push({
          alertType: 'CONCENTRATION',
          severity: maxWeightage > 50 ? 'CRITICAL' : 'HIGH',
          message: `Single holding concentration is ${maxWeightage.toFixed(2)}%`,
          metric: 'Concentration',
          currentValue: maxWeightage,
          threshold: maxWeightage > 50 ? 50 : 30,
        });
      }

      return alerts;
    } catch (error) {
      logger.error('Failed to check risk alerts', error);
      throw error;
    }
  }

  static async getPortfolioStats(tenantId: string): Promise<any> {
    try {
      return await PortfolioRepository.getPortfolioStats(tenantId);
    } catch (error) {
      logger.error('Failed to get portfolio stats', error);
      throw error;
    }
  }

  static async getTopPortfolios(tenantId: string, limit?: number): Promise<any[]> {
    try {
      return await PortfolioRepository.getTopPortfolios(tenantId, limit || 10);
    } catch (error) {
      logger.error('Failed to get top portfolios', error);
      throw error;
    }
  }
}

import { v4 as uuidv4 } from 'uuid';
import PnLTimelineRepository from '../database/repositories/PnLTimelineRepository.js';
import TradeRepository from '../database/repositories/TradeRepository.js';
import PositionRepository from '../database/repositories/PositionRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('PnLService');

export default class PnLService {
  static async calculateRealizedPnL(clientId: string, tenantId: string): Promise<number> {
    try {
      const trades = await TradeRepository.findByClientId(clientId, tenantId, 1, 10000);
      let realizedPnL = 0;

      trades.data.forEach(t => {
        if (t.side === 'SELL') {
          realizedPnL += t.executionPrice * t.quantity - (t.totalValue || 0);
        }
      });

      return realizedPnL;
    } catch (error) {
      logger.error('Failed to calculate realized PnL', error);
      throw error;
    }
  }

  static async calculateUnrealizedPnL(clientId: string, tenantId: string): Promise<number> {
    try {
      const positions = await PositionRepository.findByClient(clientId, tenantId);
      return positions.reduce((sum, p) => sum + (p.pnl || 0), 0);
    } catch (error) {
      logger.error('Failed to calculate unrealized PnL', error);
      throw error;
    }
  }

  static async calculateDailyPnL(clientId: string, tenantId: string): Promise<number> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const trades = await TradeRepository.findTodayTrades(clientId, tenantId);
      let dailyPnL = 0;

      trades.forEach(t => {
        if (t.side === 'SELL') {
          dailyPnL += (t.executionPrice * t.quantity) - t.totalValue;
        } else {
          dailyPnL -= t.totalValue;
        }
      });

      return dailyPnL;
    } catch (error) {
      logger.error('Failed to calculate daily PnL', error);
      throw error;
    }
  }

  static async getPnLSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const realizedPnL = await this.calculateRealizedPnL(clientId, tenantId);
      const unrealizedPnL = await this.calculateUnrealizedPnL(clientId, tenantId);
      const dailyPnL = await this.calculateDailyPnL(clientId, tenantId);

      return {
        realizedPnL,
        unrealizedPnL,
        dailyPnL,
        totalPnL: realizedPnL + unrealizedPnL,
      };
    } catch (error) {
      logger.error('Failed to get PnL summary', error);
      throw error;
    }
  }

  static async getPnLHistory(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<any> {
    try {
      return await PnLTimelineRepository.findByClientId(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get PnL history', error);
      throw error;
    }
  }

  static async getPnLByDateRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<any[]> {
    try {
      return await PnLTimelineRepository.findByDateRange(clientId, tenantId, startDate, endDate);
    } catch (error) {
      logger.error('Failed to get PnL by date range', error);
      throw error;
    }
  }

  static async getMonthlyPnL(clientId: string, tenantId: string, year: number, month: number): Promise<any> {
    try {
      return await PnLTimelineRepository.getMonthlyPnL(clientId, tenantId, year, month);
    } catch (error) {
      logger.error('Failed to get monthly PnL', error);
      throw error;
    }
  }

  static async getAttributionAnalysis(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    try {
      return await PnLTimelineRepository.getAttributionAnalysis(clientId, tenantId, startDate, endDate);
    } catch (error) {
      logger.error('Failed to get attribution analysis', error);
      throw error;
    }
  }

  static async getPnLTrendBySymbol(clientId: string, tenantId: string, symbol: string, days: number = 30): Promise<any[]> {
    try {
      return await PnLTimelineRepository.getPnLTrendBySymbol(clientId, tenantId, symbol, days);
    } catch (error) {
      logger.error('Failed to get PnL trend', error);
      throw error;
    }
  }

  static async recordPnL(portfolioId: string, clientId: string, tenantId: string, pnlData: any): Promise<any> {
    try {
      return await PnLTimelineRepository.create({
        _id: uuidv4(),
        portfolioId,
        clientId,
        date: new Date(),
        period: pnlData.period || 'DAILY',
        realizedPnL: pnlData.realizedPnL,
        unrealizedPnL: pnlData.unrealizedPnL,
        dayPnL: pnlData.dayPnL,
        totalPnL: pnlData.totalPnL,
        totalPnLPercent: pnlData.totalPnLPercent,
        portfolioValue: pnlData.portfolioValue,
        capitalInvested: pnlData.capitalInvested,
        attribution: pnlData.attribution,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to record PnL', error);
      throw error;
    }
  }

  static async calculatePositionPnL(positionId: string, tenantId: string): Promise<any> {
    try {
      const position = await PositionRepository.findById(positionId, tenantId);
      if (!position) throw new Error('Position not found');

      return {
        symbol: position.symbol,
        quantity: position.netQuantity,
        averagePrice: position.averageBuyPrice,
        currentPrice: position.lastPrice,
        unrealizedPnL: position.pnl,
        pnlPercent: position.pnlPercent,
        marketValue: position.marketValue,
      };
    } catch (error) {
      logger.error('Failed to calculate position PnL', error);
      throw error;
    }
  }

  static async getClientPnLSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const summary = await PnLTimelineRepository.getPnLSummary(clientId, tenantId);
      return summary;
    } catch (error) {
      logger.error('Failed to get client PnL summary', error);
      throw error;
    }
  }

  static async getProviderPnLSummary(providerId: string, tenantId: string): Promise<any> {
    try {
      const timelines = await PnLTimelineRepository.findByProviderId(providerId, tenantId);

      return {
        totalRecords: timelines.length,
        totalPnL: timelines.reduce((sum, t) => sum + t.totalPnL, 0),
        totalRealizedPnL: timelines.reduce((sum, t) => sum + t.realizedPnL, 0),
        totalUnrealizedPnL: timelines.reduce((sum, t) => sum + t.unrealizedPnL, 0),
        avgReturn: timelines.reduce((sum, t) => sum + t.totalPnLPercent, 0) / timelines.length,
      };
    } catch (error) {
      logger.error('Failed to get provider PnL summary', error);
      throw error;
    }
  }
}

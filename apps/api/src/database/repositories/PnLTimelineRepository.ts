import PnLTimeline, { IPnLTimeline } from '../models/PnLTimeline.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('PnLTimelineRepository');

export default class PnLTimelineRepository {
  static async create(data: Partial<IPnLTimeline>): Promise<IPnLTimeline> {
    try {
      return await PnLTimeline.create(data);
    } catch (error) {
      logger.error('Failed to create PnL timeline', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IPnLTimeline[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        PnLTimeline.find({ clientId, tenantId, deletedAt: null })
          .sort({ date: -1 })
          .skip(skip)
          .limit(limit),
        PnLTimeline.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find PnL timeline by client', error);
      throw error;
    }
  }

  static async findByPortfolioId(portfolioId: string, tenantId: string): Promise<IPnLTimeline[]> {
    try {
      return await PnLTimeline.find({ portfolioId, tenantId, deletedAt: null }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find PnL timeline by portfolio', error);
      throw error;
    }
  }

  static async findByProviderId(providerId: string, tenantId: string): Promise<IPnLTimeline[]> {
    try {
      return await PnLTimeline.find({ providerId, tenantId, deletedAt: null }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find PnL timeline by provider', error);
      throw error;
    }
  }

  static async findByDateRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<IPnLTimeline[]> {
    try {
      return await PnLTimeline.find({
        clientId,
        tenantId,
        date: { $gte: startDate, $lte: endDate },
        deletedAt: null,
      }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find PnL timeline by date range', error);
      throw error;
    }
  }

  static async findByPeriod(clientId: string, tenantId: string, period: string, limit: number = 100): Promise<IPnLTimeline[]> {
    try {
      return await PnLTimeline.find({
        clientId,
        tenantId,
        period,
        deletedAt: null,
      })
        .sort({ date: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to find PnL timeline by period', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IPnLTimeline>): Promise<IPnLTimeline | null> {
    try {
      return await PnLTimeline.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update PnL timeline', error);
      throw error;
    }
  }

  static async getPnLSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await PnLTimeline.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalRecords: { $sum: 1 },
            totalRealizedPnL: { $sum: '$realizedPnL' },
            totalUnrealizedPnL: { $sum: '$unrealizedPnL' },
            totalDayPnL: { $sum: '$dayPnL' },
            totalPnL: { $sum: '$totalPnL' },
            avgReturn: { $avg: '$totalPnLPercent' },
            maxPnL: { $max: '$totalPnL' },
            minPnL: { $min: '$totalPnL' },
          },
        },
      ]);

      return result[0] || {
        totalRecords: 0,
        totalRealizedPnL: 0,
        totalUnrealizedPnL: 0,
        totalDayPnL: 0,
        totalPnL: 0,
        avgReturn: 0,
        maxPnL: 0,
        minPnL: 0,
      };
    } catch (error) {
      logger.error('Failed to get PnL summary', error);
      throw error;
    }
  }

  static async getMonthlyPnL(clientId: string, tenantId: string, year: number, month: number): Promise<any> {
    try {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      const result = await PnLTimeline.find({
        clientId,
        tenantId,
        date: { $gte: startDate, $lte: endDate },
        period: 'DAILY',
        deletedAt: null,
      }).sort({ date: 1 });

      return {
        month,
        year,
        records: result.length,
        data: result,
      };
    } catch (error) {
      logger.error('Failed to get monthly PnL', error);
      throw error;
    }
  }

  static async getAttributionAnalysis(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    try {
      const result = await PnLTimeline.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            date: { $gte: startDate, $lte: endDate },
            deletedAt: null,
          },
        },
        {
          $unwind: '$attribution.bySymbol',
        },
        {
          $group: {
            _id: '$attribution.bySymbol.symbol',
            totalPnL: { $sum: '$attribution.bySymbol.pnl' },
            avgPnL: { $avg: '$attribution.bySymbol.pnl' },
          },
        },
        {
          $sort: { totalPnL: -1 },
        },
      ]);

      return result;
    } catch (error) {
      logger.error('Failed to get attribution analysis', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IPnLTimeline | null> {
    try {
      return await PnLTimeline.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete PnL timeline', error);
      throw error;
    }
  }

  static async bulkCreate(timelines: Partial<IPnLTimeline>[]): Promise<IPnLTimeline[]> {
    try {
      return await PnLTimeline.insertMany(timelines);
    } catch (error) {
      logger.error('Failed to bulk create PnL timelines', error);
      throw error;
    }
  }

  static async getPnLTrendBySymbol(clientId: string, tenantId: string, symbol: string, days: number = 30): Promise<any[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      return await PnLTimeline.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            date: { $gte: startDate },
            deletedAt: null,
          },
        },
        {
          $unwind: '$attribution.bySymbol',
        },
        {
          $match: {
            'attribution.bySymbol.symbol': symbol,
          },
        },
        {
          $sort: { date: 1 },
        },
        {
          $project: {
            _id: 0,
            date: 1,
            pnl: '$attribution.bySymbol.pnl',
          },
        },
      ]);
    } catch (error) {
      logger.error('Failed to get PnL trend by symbol', error);
      throw error;
    }
  }
}

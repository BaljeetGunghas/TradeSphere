import AnalyticsSnapshot, { IAnalyticsSnapshot } from '../models/AnalyticsSnapshot.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AnalyticsSnapshotRepository');

export default class AnalyticsSnapshotRepository {
  static async create(data: Partial<IAnalyticsSnapshot>): Promise<IAnalyticsSnapshot> {
    try {
      return await AnalyticsSnapshot.create(data);
    } catch (error) {
      logger.error('Failed to create analytics snapshot', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IAnalyticsSnapshot | null> {
    try {
      return await AnalyticsSnapshot.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find snapshot', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IAnalyticsSnapshot[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AnalyticsSnapshot.find({ clientId, tenantId, deletedAt: null })
          .sort({ date: -1 })
          .skip(skip)
          .limit(limit),
        AnalyticsSnapshot.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find snapshots by client', error);
      throw error;
    }
  }

  static async findByPortfolioId(portfolioId: string, tenantId: string): Promise<IAnalyticsSnapshot[]> {
    try {
      return await AnalyticsSnapshot.find({
        portfolioId,
        tenantId,
        deletedAt: null,
      }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find snapshots by portfolio', error);
      throw error;
    }
  }

  static async findLatestByClient(clientId: string, tenantId: string): Promise<IAnalyticsSnapshot | null> {
    try {
      return await AnalyticsSnapshot.findOne({ clientId, tenantId, deletedAt: null }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find latest snapshot', error);
      throw error;
    }
  }

  static async findByDateRange(clientId: string, tenantId: string, startDate: Date, endDate: Date, period?: string): Promise<IAnalyticsSnapshot[]> {
    try {
      const query: any = {
        clientId,
        tenantId,
        date: { $gte: startDate, $lte: endDate },
        deletedAt: null,
      };
      if (period) query.period = period;

      return await AnalyticsSnapshot.find(query).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find snapshots by date range', error);
      throw error;
    }
  }

  static async findByProviderId(providerId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IAnalyticsSnapshot[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AnalyticsSnapshot.find({ providerId, tenantId, deletedAt: null })
          .sort({ date: -1 })
          .skip(skip)
          .limit(limit),
        AnalyticsSnapshot.countDocuments({ providerId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find snapshots by provider', error);
      throw error;
    }
  }

  static async getAggregatedMetrics(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await AnalyticsSnapshot.aggregate([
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
            avgReturn: { $avg: '$returnPercentage' },
            maxReturn: { $max: '$returnPercentage' },
            minReturn: { $min: '$returnPercentage' },
            avgSharpe: { $avg: '$sharpeRatio' },
            avgVolatility: { $avg: '$volatility' },
            avgWinRate: { $avg: '$winRate' },
            totalRecords: { $sum: 1 },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get aggregated metrics', error);
      throw error;
    }
  }

  static async getMetricsTrend(clientId: string, tenantId: string, metric: string, days: number = 30): Promise<any[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const result = await AnalyticsSnapshot.find({
        clientId,
        tenantId,
        date: { $gte: startDate },
        period: 'DAILY',
        deletedAt: null,
      })
        .select({
          date: 1,
          [metric]: 1,
        })
        .sort({ date: 1 });

      return result;
    } catch (error) {
      logger.error('Failed to get metrics trend', error);
      throw error;
    }
  }

  static async getPercentilStats(tenantId: string, metric: string): Promise<any> {
    try {
      const result = await AnalyticsSnapshot.aggregate([
        {
          $match: {
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            p25: {
              $min: {
                $cond: [
                  { $lte: [`$${metric}`, { $percentile: { input: `$${metric}`, k: [0.25] } }] },
                  `$${metric}`,
                  null,
                ],
              },
            },
            p50: { $avg: `$${metric}` },
            p75: { $max: `$${metric}` },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get percentile stats', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IAnalyticsSnapshot>): Promise<IAnalyticsSnapshot | null> {
    try {
      return await AnalyticsSnapshot.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update snapshot', error);
      throw error;
    }
  }

  static async bulkCreate(snapshots: Partial<IAnalyticsSnapshot>[]): Promise<IAnalyticsSnapshot[]> {
    try {
      return await AnalyticsSnapshot.insertMany(snapshots);
    } catch (error) {
      logger.error('Failed to bulk create snapshots', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAnalyticsSnapshot | null> {
    try {
      return await AnalyticsSnapshot.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete snapshot', error);
      throw error;
    }
  }
}

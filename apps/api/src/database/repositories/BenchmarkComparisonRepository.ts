import BenchmarkComparison, { IBenchmarkComparison } from '../models/BenchmarkComparison.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('BenchmarkComparisonRepository');

export default class BenchmarkComparisonRepository {
  static async create(data: Partial<IBenchmarkComparison>): Promise<IBenchmarkComparison> {
    try {
      return await BenchmarkComparison.create(data);
    } catch (error) {
      logger.error('Failed to create benchmark comparison', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IBenchmarkComparison | null> {
    try {
      return await BenchmarkComparison.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find benchmark comparison', error);
      throw error;
    }
  }

  static async findByClientAndBenchmark(clientId: string, benchmarkType: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IBenchmarkComparison[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        BenchmarkComparison.find({
          clientId,
          benchmarkType,
          tenantId,
          deletedAt: null,
        })
          .sort({ date: -1 })
          .skip(skip)
          .limit(limit),
        BenchmarkComparison.countDocuments({
          clientId,
          benchmarkType,
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find comparisons by client and benchmark', error);
      throw error;
    }
  }

  static async findByPortfolioAndBenchmark(portfolioId: string, benchmarkType: string, tenantId: string): Promise<IBenchmarkComparison[]> {
    try {
      return await BenchmarkComparison.find({
        portfolioId,
        benchmarkType,
        tenantId,
        deletedAt: null,
      }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find comparisons by portfolio and benchmark', error);
      throw error;
    }
  }

  static async getLatestComparison(clientId: string, benchmarkType: string, tenantId: string): Promise<IBenchmarkComparison | null> {
    try {
      return await BenchmarkComparison.findOne({
        clientId,
        benchmarkType,
        tenantId,
        deletedAt: null,
      }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to get latest comparison', error);
      throw error;
    }
  }

  static async getComparisonStats(clientId: string, benchmarkType: string, tenantId: string): Promise<any> {
    try {
      const result = await BenchmarkComparison.aggregate([
        {
          $match: {
            clientId,
            benchmarkType,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            avgOutperformance: { $avg: '$outperformance' },
            maxOutperformance: { $max: '$outperformance' },
            minOutperformance: { $min: '$outperformance' },
            avgAlpha: { $avg: '$alpha' },
            avgBeta: { $avg: '$beta' },
            avgSharpeOutperformance: { $avg: '$sharpeOutperformance' },
            avgInformationRatio: { $avg: '$informationRatio' },
            recordCount: { $sum: 1 },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get comparison stats', error);
      throw error;
    }
  }

  static async getOutperformanceTrend(clientId: string, benchmarkType: string, tenantId: string, days: number = 90): Promise<any[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      return await BenchmarkComparison.find({
        clientId,
        benchmarkType,
        tenantId,
        date: { $gte: startDate },
        period: 'DAILY',
        deletedAt: null,
      })
        .select({
          date: 1,
          outperformance: 1,
          alpha: 1,
          beta: 1,
          informationRatio: 1,
        })
        .sort({ date: 1 });
    } catch (error) {
      logger.error('Failed to get outperformance trend', error);
      throw error;
    }
  }

  static async getClientBenchmarkAnalysis(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await BenchmarkComparison.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$benchmarkType',
            latestComparison: { $last: '$$ROOT' },
            avgOutperformance: { $avg: '$outperformance' },
            avgAlpha: { $avg: '$alpha' },
            avgBeta: { $avg: '$beta' },
            recordCount: { $sum: 1 },
          },
        },
        {
          $sort: { 'latestComparison.date': -1 },
        },
      ]);
    } catch (error) {
      logger.error('Failed to get client benchmark analysis', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IBenchmarkComparison>): Promise<IBenchmarkComparison | null> {
    try {
      return await BenchmarkComparison.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update benchmark comparison', error);
      throw error;
    }
  }

  static async bulkCreate(comparisons: Partial<IBenchmarkComparison>[]): Promise<IBenchmarkComparison[]> {
    try {
      return await BenchmarkComparison.insertMany(comparisons);
    } catch (error) {
      logger.error('Failed to bulk create comparisons', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IBenchmarkComparison | null> {
    try {
      return await BenchmarkComparison.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete benchmark comparison', error);
      throw error;
    }
  }
}

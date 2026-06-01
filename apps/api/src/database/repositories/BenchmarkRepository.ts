import Benchmark, { IBenchmark } from '../models/Benchmark.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('BenchmarkRepository');

export default class BenchmarkRepository {
  static async create(data: Partial<IBenchmark>): Promise<IBenchmark> {
    try {
      return await Benchmark.create(data);
    } catch (error) {
      logger.error('Failed to create benchmark', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IBenchmark | null> {
    try {
      return await Benchmark.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find benchmark', error);
      throw error;
    }
  }

  static async findLatestByType(benchmarkType: string, tenantId: string): Promise<IBenchmark | null> {
    try {
      return await Benchmark.findOne({ benchmarkType, tenantId, deletedAt: null }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find latest benchmark', error);
      throw error;
    }
  }

  static async findByDateRange(benchmarkType: string, tenantId: string, startDate: Date, endDate: Date, period?: string): Promise<IBenchmark[]> {
    try {
      const query: any = {
        benchmarkType,
        tenantId,
        date: { $gte: startDate, $lte: endDate },
        deletedAt: null,
      };
      if (period) query.period = period;

      return await Benchmark.find(query).sort({ date: 1 });
    } catch (error) {
      logger.error('Failed to find benchmarks by date range', error);
      throw error;
    }
  }

  static async findAll(benchmarkType: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IBenchmark[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Benchmark.find({ benchmarkType, tenantId, deletedAt: null })
          .sort({ date: -1 })
          .skip(skip)
          .limit(limit),
        Benchmark.countDocuments({ benchmarkType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find all benchmarks', error);
      throw error;
    }
  }

  static async findBySymbol(benchmarkSymbol: string, tenantId: string): Promise<IBenchmark[]> {
    try {
      return await Benchmark.find({ benchmarkSymbol, tenantId, deletedAt: null }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find benchmarks by symbol', error);
      throw error;
    }
  }

  static async getBenchmarkStats(benchmarkType: string, tenantId: string): Promise<any> {
    try {
      const result = await Benchmark.aggregate([
        {
          $match: {
            benchmarkType,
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
            avgVolatility: { $avg: '$volatility' },
            avgSharpe: { $avg: '$sharpeRatio' },
            minDrawdown: { $min: '$maxDrawdown' },
            recordCount: { $sum: 1 },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get benchmark stats', error);
      throw error;
    }
  }

  static async getAllBenchmarkTypes(tenantId: string): Promise<string[]> {
    try {
      const result = await Benchmark.distinct('benchmarkType', { tenantId, deletedAt: null });
      return result;
    } catch (error) {
      logger.error('Failed to get benchmark types', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IBenchmark>): Promise<IBenchmark | null> {
    try {
      return await Benchmark.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update benchmark', error);
      throw error;
    }
  }

  static async bulkCreate(benchmarks: Partial<IBenchmark>[]): Promise<IBenchmark[]> {
    try {
      return await Benchmark.insertMany(benchmarks);
    } catch (error) {
      logger.error('Failed to bulk create benchmarks', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IBenchmark | null> {
    try {
      return await Benchmark.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete benchmark', error);
      throw error;
    }
  }

  static async getHistoryForComparison(benchmarkType: string, tenantId: string, days: number = 365): Promise<IBenchmark[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      return await Benchmark.find({
        benchmarkType,
        tenantId,
        date: { $gte: startDate },
        period: 'DAILY',
        deletedAt: null,
      }).sort({ date: 1 });
    } catch (error) {
      logger.error('Failed to get history for comparison', error);
      throw error;
    }
  }
}

import { Request, Response, NextFunction } from 'express';
import BenchmarkService from '../services/benchmark.service.js';
import { createLogger } from '../utils/logger.js';
import {
  createBenchmarkSchema,
  updateBenchmarkSchema,
  createBenchmarkComparisonSchema,
  updateBenchmarkComparisonSchema,
  getBenchmarkHistorySchema,
  getBenchmarkComparisonSchema,
  getOutperformanceTrendSchema,
} from '../validators/benchmark.validator.js';

const logger = createLogger('BenchmarkController');

export default class BenchmarkController {
  static async createBenchmark(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createBenchmarkSchema.parse(req.body);
      const benchmark = await BenchmarkService.createBenchmark({
        ...data,
        tenantId: req.tenantId,
      });

      res.status(201).json({
        success: true,
        data: benchmark,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBenchmark(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const benchmark = await BenchmarkService.getBenchmarkById(id, req.tenantId);

      if (!benchmark) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Benchmark not found' },
        });
      }

      res.json({
        success: true,
        data: benchmark,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getLatestBenchmark(req: Request, res: Response, next: NextFunction) {
    try {
      const { benchmarkType } = req.params;
      const benchmark = await BenchmarkService.getLatestBenchmark(benchmarkType, req.tenantId);

      if (!benchmark) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Benchmark not found' },
        });
      }

      res.json({
        success: true,
        data: benchmark,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBenchmarkHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const { benchmarkType } = req.params;
      const { days } = getBenchmarkHistorySchema.parse(req.query);

      const benchmarks = await BenchmarkService.getBenchmarkHistory(benchmarkType, req.tenantId, days);

      res.json({
        success: true,
        data: benchmarks,
        count: benchmarks.length,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAllBenchmarks(req: Request, res: Response, next: NextFunction) {
    try {
      const { benchmarkType, page, limit } = req.query;
      const result = await BenchmarkService.getAllBenchmarks(
        benchmarkType as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBenchmarkStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { benchmarkType } = req.params;
      const stats = await BenchmarkService.getBenchmarkStats(benchmarkType, req.tenantId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateBenchmark(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = updateBenchmarkSchema.parse(req.body);
      const benchmark = await BenchmarkService.getBenchmarkById(id, req.tenantId);

      if (!benchmark) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Benchmark not found' },
        });
      }

      const updated = await BenchmarkRepository.update(id, req.tenantId, data);

      res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createComparison(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createBenchmarkComparisonSchema.parse(req.body);
      const comparison = await BenchmarkService.createComparison({
        ...data,
        tenantId: req.tenantId,
      });

      res.status(201).json({
        success: true,
        data: comparison,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getComparison(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const comparison = await BenchmarkService.getComparisonById(id, req.tenantId);

      if (!comparison) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Comparison not found' },
        });
      }

      res.json({
        success: true,
        data: comparison,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getClientComparisons(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId, benchmarkType, page, limit } = req.query;
      const result = await BenchmarkService.getClientComparisons(
        clientId as string,
        benchmarkType as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getComparisonStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId, benchmarkType } = req.query;
      const stats = await BenchmarkService.getComparisonStats(
        clientId as string,
        benchmarkType as string,
        req.tenantId
      );

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOutperformanceTrend(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId, benchmarkType, days } = getOutperformanceTrendSchema.parse(req.query);
      const trend = await BenchmarkService.getOutperformanceTrend(
        clientId,
        benchmarkType,
        req.tenantId,
        days
      );

      res.json({
        success: true,
        data: trend,
        count: trend.length,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBenchmarkAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId } = req.params;
      const analysis = await BenchmarkService.getBenchmarkAnalysis(clientId, req.tenantId);

      res.json({
        success: true,
        data: analysis,
        count: analysis.length,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateComparison(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = updateBenchmarkComparisonSchema.parse(req.body);
      const comparison = await BenchmarkService.getComparisonById(id, req.tenantId);

      if (!comparison) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Comparison not found' },
        });
      }

      const updated = await BenchmarkService.updateComparison(id, req.tenantId, data);

      res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}

import BenchmarkRepository from '../database/repositories/BenchmarkRepository.js';

import BenchmarkRepository from '../database/repositories/BenchmarkRepository.js';
import BenchmarkComparisonRepository from '../database/repositories/BenchmarkComparisonRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('BenchmarkService');

interface BenchmarkMetrics {
  returns: number[];
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
}

interface ComparisonMetrics {
  beta: number;
  alpha: number;
  correlation: number;
  trackingError: number;
  informationRatio: number;
}

export default class BenchmarkService {
  static async createBenchmark(data: any) {
    try {
      return await BenchmarkRepository.create(data);
    } catch (error) {
      logger.error('Failed to create benchmark', error);
      throw error;
    }
  }

  static async getBenchmarkById(id: string, tenantId: string) {
    try {
      return await BenchmarkRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get benchmark', error);
      throw error;
    }
  }

  static async getLatestBenchmark(benchmarkType: string, tenantId: string) {
    try {
      return await BenchmarkRepository.findLatestByType(benchmarkType, tenantId);
    } catch (error) {
      logger.error('Failed to get latest benchmark', error);
      throw error;
    }
  }

  static async getBenchmarkHistory(benchmarkType: string, tenantId: string, days: number = 365) {
    try {
      return await BenchmarkRepository.getHistoryForComparison(benchmarkType, tenantId, days);
    } catch (error) {
      logger.error('Failed to get benchmark history', error);
      throw error;
    }
  }

  static async getBenchmarksByDateRange(benchmarkType: string, tenantId: string, startDate: Date, endDate: Date, period?: string) {
    try {
      return await BenchmarkRepository.findByDateRange(benchmarkType, tenantId, startDate, endDate, period);
    } catch (error) {
      logger.error('Failed to get benchmarks by date range', error);
      throw error;
    }
  }

  static async getAllBenchmarks(benchmarkType: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await BenchmarkRepository.findAll(benchmarkType, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get all benchmarks', error);
      throw error;
    }
  }

  static async getBenchmarkStats(benchmarkType: string, tenantId: string) {
    try {
      return await BenchmarkRepository.getBenchmarkStats(benchmarkType, tenantId);
    } catch (error) {
      logger.error('Failed to get benchmark stats', error);
      throw error;
    }
  }

  static async calculateVolatility(returns: number[]): Promise<number> {
    try {
      if (returns.length < 2) return 0;

      const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
      const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
      return Math.sqrt(variance) * Math.sqrt(252);
    } catch (error) {
      logger.error('Failed to calculate volatility', error);
      throw error;
    }
  }

  static async calculateSharpeRatio(returns: number[], riskFreeRate: number = 0.05): Promise<number> {
    try {
      if (returns.length < 2) return 0;

      const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
      const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
      const volatility = Math.sqrt(variance) * Math.sqrt(252);

      if (volatility === 0) return 0;
      return (mean * 252 - riskFreeRate) / volatility;
    } catch (error) {
      logger.error('Failed to calculate sharpe ratio', error);
      throw error;
    }
  }

  static async calculateMaxDrawdown(returns: number[]): Promise<number> {
    try {
      if (returns.length < 2) return 0;

      let cumulativeReturn = 1;
      let peak = 1;
      let maxDrawdown = 0;

      for (const ret of returns) {
        cumulativeReturn *= 1 + ret;
        peak = Math.max(peak, cumulativeReturn);
        const drawdown = (cumulativeReturn - peak) / peak;
        maxDrawdown = Math.min(maxDrawdown, drawdown);
      }

      return Math.abs(maxDrawdown);
    } catch (error) {
      logger.error('Failed to calculate max drawdown', error);
      throw error;
    }
  }

  static async createComparison(data: any) {
    try {
      return await BenchmarkComparisonRepository.create(data);
    } catch (error) {
      logger.error('Failed to create comparison', error);
      throw error;
    }
  }

  static async getComparisonById(id: string, tenantId: string) {
    try {
      return await BenchmarkComparisonRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get comparison', error);
      throw error;
    }
  }

  static async getComparison(clientId: string, benchmarkType: string, tenantId: string) {
    try {
      return await BenchmarkComparisonRepository.getLatestComparison(clientId, benchmarkType, tenantId);
    } catch (error) {
      logger.error('Failed to get comparison', error);
      throw error;
    }
  }

  static async getClientComparisons(clientId: string, benchmarkType: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await BenchmarkComparisonRepository.findByClientAndBenchmark(clientId, benchmarkType, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get client comparisons', error);
      throw error;
    }
  }

  static async getComparisonStats(clientId: string, benchmarkType: string, tenantId: string) {
    try {
      return await BenchmarkComparisonRepository.getComparisonStats(clientId, benchmarkType, tenantId);
    } catch (error) {
      logger.error('Failed to get comparison stats', error);
      throw error;
    }
  }

  static async getOutperformanceTrend(clientId: string, benchmarkType: string, tenantId: string, days: number = 90) {
    try {
      return await BenchmarkComparisonRepository.getOutperformanceTrend(clientId, benchmarkType, tenantId, days);
    } catch (error) {
      logger.error('Failed to get outperformance trend', error);
      throw error;
    }
  }

  static async getBenchmarkAnalysis(clientId: string, tenantId: string) {
    try {
      return await BenchmarkComparisonRepository.getClientBenchmarkAnalysis(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get benchmark analysis', error);
      throw error;
    }
  }

  static async calculateBeta(portfolioReturns: number[], benchmarkReturns: number[]): Promise<number> {
    try {
      if (portfolioReturns.length < 2 || benchmarkReturns.length < 2) return 0;

      const benchmarkMean = benchmarkReturns.reduce((a, b) => a + b, 0) / benchmarkReturns.length;
      const benchmarkVariance = benchmarkReturns.reduce((sum, ret) => sum + Math.pow(ret - benchmarkMean, 2), 0) / benchmarkReturns.length;

      if (benchmarkVariance === 0) return 0;

      const portfolioMean = portfolioReturns.reduce((a, b) => a + b, 0) / portfolioReturns.length;
      let covariance = 0;

      for (let i = 0; i < Math.min(portfolioReturns.length, benchmarkReturns.length); i++) {
        covariance += (portfolioReturns[i] - portfolioMean) * (benchmarkReturns[i] - benchmarkMean);
      }

      covariance /= Math.min(portfolioReturns.length, benchmarkReturns.length);
      return covariance / benchmarkVariance;
    } catch (error) {
      logger.error('Failed to calculate beta', error);
      throw error;
    }
  }

  static async calculateAlpha(portfolioReturn: number, benchmarkReturn: number, beta: number, riskFreeRate: number = 0.05): Promise<number> {
    try {
      return (portfolioReturn - riskFreeRate) - beta * (benchmarkReturn - riskFreeRate);
    } catch (error) {
      logger.error('Failed to calculate alpha', error);
      throw error;
    }
  }

  static async calculateCorrelation(portfolioReturns: number[], benchmarkReturns: number[]): Promise<number> {
    try {
      if (portfolioReturns.length < 2 || benchmarkReturns.length < 2) return 0;

      const minLength = Math.min(portfolioReturns.length, benchmarkReturns.length);
      const portfolioSlice = portfolioReturns.slice(-minLength);
      const benchmarkSlice = benchmarkReturns.slice(-minLength);

      const portfolioMean = portfolioSlice.reduce((a, b) => a + b, 0) / minLength;
      const benchmarkMean = benchmarkSlice.reduce((a, b) => a + b, 0) / minLength;

      let covariance = 0;
      let portfolioVariance = 0;
      let benchmarkVariance = 0;

      for (let i = 0; i < minLength; i++) {
        const pDiff = portfolioSlice[i] - portfolioMean;
        const bDiff = benchmarkSlice[i] - benchmarkMean;

        covariance += pDiff * bDiff;
        portfolioVariance += pDiff * pDiff;
        benchmarkVariance += bDiff * bDiff;
      }

      const denominator = Math.sqrt(portfolioVariance * benchmarkVariance);
      if (denominator === 0) return 0;

      return covariance / denominator;
    } catch (error) {
      logger.error('Failed to calculate correlation', error);
      throw error;
    }
  }

  static async calculateTrackingError(portfolioReturns: number[], benchmarkReturns: number[]): Promise<number> {
    try {
      if (portfolioReturns.length < 2 || benchmarkReturns.length < 2) return 0;

      const minLength = Math.min(portfolioReturns.length, benchmarkReturns.length);
      const differences: number[] = [];

      for (let i = 0; i < minLength; i++) {
        differences.push(portfolioReturns[i] - benchmarkReturns[i]);
      }

      const mean = differences.reduce((a, b) => a + b, 0) / minLength;
      const variance = differences.reduce((sum, diff) => sum + Math.pow(diff - mean, 2), 0) / minLength;

      return Math.sqrt(variance) * Math.sqrt(252);
    } catch (error) {
      logger.error('Failed to calculate tracking error', error);
      throw error;
    }
  }

  static async calculateInformationRatio(activeReturn: number, trackingError: number): Promise<number> {
    try {
      if (trackingError === 0) return 0;
      return activeReturn / trackingError;
    } catch (error) {
      logger.error('Failed to calculate information ratio', error);
      throw error;
    }
  }

  static async compareBenchmarks(portfolioMetrics: any, benchmarkMetrics: any): Promise<ComparisonMetrics> {
    try {
      const portfolioReturns = portfolioMetrics.returns || [];
      const benchmarkReturns = benchmarkMetrics.returns || [];

      const beta = await this.calculateBeta(portfolioReturns, benchmarkReturns);
      const alpha = await this.calculateAlpha(
        portfolioMetrics.totalReturn || 0,
        benchmarkMetrics.totalReturn || 0,
        beta
      );
      const correlation = await this.calculateCorrelation(portfolioReturns, benchmarkReturns);
      const trackingError = await this.calculateTrackingError(portfolioReturns, benchmarkReturns);
      const informationRatio = await this.calculateInformationRatio(
        (portfolioMetrics.totalReturn || 0) - (benchmarkMetrics.totalReturn || 0),
        trackingError
      );

      return {
        beta,
        alpha,
        correlation,
        trackingError,
        informationRatio,
      };
    } catch (error) {
      logger.error('Failed to compare benchmarks', error);
      throw error;
    }
  }

  static async updateComparison(id: string, tenantId: string, data: any) {
    try {
      return await BenchmarkComparisonRepository.update(id, tenantId, data);
    } catch (error) {
      logger.error('Failed to update comparison', error);
      throw error;
    }
  }

  static async bulkCreateComparisons(comparisons: any[]) {
    try {
      return await BenchmarkComparisonRepository.bulkCreate(comparisons);
    } catch (error) {
      logger.error('Failed to bulk create comparisons', error);
      throw error;
    }
  }
}

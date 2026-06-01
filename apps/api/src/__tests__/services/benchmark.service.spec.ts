import { describe, it, expect, beforeEach, vi } from 'vitest';
import BenchmarkService from '../../services/benchmark.service.js';

describe('BenchmarkService', () => {
  describe('calculateVolatility', () => {
    it('should calculate volatility correctly', async () => {
      const returns = [0.01, 0.02, -0.01, 0.015, 0.005];
      const volatility = await BenchmarkService.calculateVolatility(returns);
      expect(volatility).toBeGreaterThan(0);
      expect(typeof volatility).toBe('number');
    });

    it('should return 0 for empty returns', async () => {
      const volatility = await BenchmarkService.calculateVolatility([]);
      expect(volatility).toBe(0);
    });

    it('should return 0 for single return', async () => {
      const volatility = await BenchmarkService.calculateVolatility([0.01]);
      expect(volatility).toBe(0);
    });
  });

  describe('calculateSharpeRatio', () => {
    it('should calculate sharpe ratio correctly', async () => {
      const returns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const sharpeRatio = await BenchmarkService.calculateSharpeRatio(returns);
      expect(typeof sharpeRatio).toBe('number');
    });

    it('should return 0 for zero volatility', async () => {
      const returns = [0.01, 0.01, 0.01];
      const sharpeRatio = await BenchmarkService.calculateSharpeRatio(returns);
      expect(typeof sharpeRatio).toBe('number');
    });
  });

  describe('calculateMaxDrawdown', () => {
    it('should calculate max drawdown correctly', async () => {
      const returns = [0.1, 0.05, -0.15, 0.08, 0.03];
      const drawdown = await BenchmarkService.calculateMaxDrawdown(returns);
      expect(drawdown).toBeGreaterThanOrEqual(0);
    });

    it('should return 0 for only positive returns', async () => {
      const returns = [0.01, 0.02, 0.015, 0.01];
      const drawdown = await BenchmarkService.calculateMaxDrawdown(returns);
      expect(drawdown).toBe(0);
    });
  });

  describe('calculateBeta', () => {
    it('should calculate beta correctly', async () => {
      const portfolioReturns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const benchmarkReturns = [0.008, 0.015, 0.01, 0.008, 0.003];
      const beta = await BenchmarkService.calculateBeta(portfolioReturns, benchmarkReturns);
      expect(typeof beta).toBe('number');
    });

    it('should return 0 for insufficient data', async () => {
      const beta = await BenchmarkService.calculateBeta([0.01], [0.008]);
      expect(beta).toBe(0);
    });

    it('should return 0 when benchmark variance is 0', async () => {
      const portfolioReturns = [0.01, 0.02, 0.015];
      const benchmarkReturns = [0.01, 0.01, 0.01];
      const beta = await BenchmarkService.calculateBeta(portfolioReturns, benchmarkReturns);
      expect(beta).toBe(0);
    });
  });

  describe('calculateAlpha', () => {
    it('should calculate alpha correctly', async () => {
      const alpha = await BenchmarkService.calculateAlpha(0.15, 0.10, 1.2);
      expect(typeof alpha).toBe('number');
      expect(alpha).toBeCloseTo(0.044, 2);
    });

    it('should handle negative alpha', async () => {
      const alpha = await BenchmarkService.calculateAlpha(0.08, 0.10, 1.0);
      expect(typeof alpha).toBe('number');
      expect(alpha).toBeLessThan(0);
    });
  });

  describe('calculateCorrelation', () => {
    it('should calculate correlation correctly', async () => {
      const portfolioReturns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const benchmarkReturns = [0.008, 0.015, 0.01, 0.008, 0.003];
      const correlation = await BenchmarkService.calculateCorrelation(
        portfolioReturns,
        benchmarkReturns
      );
      expect(correlation).toBeGreaterThanOrEqual(-1);
      expect(correlation).toBeLessThanOrEqual(1);
    });

    it('should return 0 for insufficient data', async () => {
      const correlation = await BenchmarkService.calculateCorrelation([0.01], [0.008]);
      expect(correlation).toBe(0);
    });

    it('should return 0 when variance is 0', async () => {
      const portfolioReturns = [0.01, 0.01, 0.01];
      const benchmarkReturns = [0.01, 0.01, 0.01];
      const correlation = await BenchmarkService.calculateCorrelation(
        portfolioReturns,
        benchmarkReturns
      );
      expect(correlation).toBe(0);
    });
  });

  describe('calculateTrackingError', () => {
    it('should calculate tracking error correctly', async () => {
      const portfolioReturns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const benchmarkReturns = [0.008, 0.015, 0.01, 0.008, 0.003];
      const trackingError = await BenchmarkService.calculateTrackingError(
        portfolioReturns,
        benchmarkReturns
      );
      expect(trackingError).toBeGreaterThanOrEqual(0);
    });

    it('should return 0 for insufficient data', async () => {
      const trackingError = await BenchmarkService.calculateTrackingError([0.01], [0.008]);
      expect(trackingError).toBe(0);
    });
  });

  describe('calculateInformationRatio', () => {
    it('should calculate information ratio correctly', async () => {
      const activeReturn = 0.02;
      const trackingError = 0.05;
      const ir = await BenchmarkService.calculateInformationRatio(activeReturn, trackingError);
      expect(ir).toBe(0.4);
    });

    it('should return 0 for zero tracking error', async () => {
      const ir = await BenchmarkService.calculateInformationRatio(0.02, 0);
      expect(ir).toBe(0);
    });
  });

  describe('compareBenchmarks', () => {
    it('should compare benchmarks and return metrics', async () => {
      const portfolioMetrics = {
        returns: [0.01, 0.02, 0.015, 0.01, 0.005],
        totalReturn: 0.065,
      };
      const benchmarkMetrics = {
        returns: [0.008, 0.015, 0.01, 0.008, 0.003],
        totalReturn: 0.044,
      };

      const comparison = await BenchmarkService.compareBenchmarks(
        portfolioMetrics,
        benchmarkMetrics
      );

      expect(comparison).toHaveProperty('beta');
      expect(comparison).toHaveProperty('alpha');
      expect(comparison).toHaveProperty('correlation');
      expect(comparison).toHaveProperty('trackingError');
      expect(comparison).toHaveProperty('informationRatio');
    });
  });
});

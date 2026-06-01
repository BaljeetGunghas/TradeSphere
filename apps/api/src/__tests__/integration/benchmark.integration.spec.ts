import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import BenchmarkService from '../../services/benchmark.service.js';
import BenchmarkRepository from '../../database/repositories/BenchmarkRepository.js';
import BenchmarkComparisonRepository from '../../database/repositories/BenchmarkComparisonRepository.js';

describe('Benchmark Integration Tests', () => {
  const tenantId = 'test-tenant';
  const mockBenchmarkData = {
    benchmarkType: 'NIFTY50',
    benchmarkName: 'Nifty 50 Index',
    benchmarkSymbol: 'NIFTY50',
    date: new Date('2024-06-01'),
    period: 'DAILY',
    open: 18000,
    high: 18100,
    low: 17900,
    close: 18050,
    volume: 1000000,
    returnPercentage: 1.5,
    xirr: 0.12,
    cagr: 0.14,
    volatility: 0.15,
    sharpeRatio: 1.2,
    maxDrawdown: 0.05,
    tenantId,
  };

  const mockComparisonData = {
    clientId: 'client-1',
    portfolioId: 'portfolio-1',
    benchmarkType: 'NIFTY50',
    date: new Date('2024-06-01'),
    period: 'DAILY',
    portfolioReturn: 0.02,
    benchmarkReturn: 0.015,
    outperformance: 0.005,
    outperformancePercent: 33.3,
    portfolioVolatility: 0.18,
    benchmarkVolatility: 0.15,
    portfolioSharpe: 1.3,
    benchmarkSharpe: 1.2,
    sharpeOutperformance: 0.1,
    portfolioDrawdown: 0.03,
    benchmarkDrawdown: 0.05,
    beta: 1.1,
    alpha: 0.01,
    correlation: 0.85,
    trackingError: 0.08,
    informationRatio: 0.125,
    tenantId,
  };

  describe('Benchmark Repository Operations', () => {
    it('should create and retrieve a benchmark', async () => {
      const benchmark = await BenchmarkRepository.create(mockBenchmarkData);
      expect(benchmark).toBeDefined();
      expect(benchmark.benchmarkType).toBe('NIFTY50');
      expect(benchmark.tenantId).toBe(tenantId);
    });

    it('should find benchmark by ID', async () => {
      const created = await BenchmarkRepository.create(mockBenchmarkData);
      const found = await BenchmarkRepository.findById(created._id.toString(), tenantId);
      expect(found).toBeDefined();
      expect(found?.benchmarkType).toBe('NIFTY50');
    });

    it('should find latest benchmark by type', async () => {
      await BenchmarkRepository.create({
        ...mockBenchmarkData,
        date: new Date('2024-05-01'),
      });
      await BenchmarkRepository.create({
        ...mockBenchmarkData,
        date: new Date('2024-06-01'),
      });

      const latest = await BenchmarkRepository.findLatestByType('NIFTY50', tenantId);
      expect(latest).toBeDefined();
      expect(latest?.date).toEqual(new Date('2024-06-01'));
    });

    it('should find benchmarks by date range', async () => {
      await BenchmarkRepository.create({
        ...mockBenchmarkData,
        date: new Date('2024-05-01'),
      });
      await BenchmarkRepository.create({
        ...mockBenchmarkData,
        date: new Date('2024-06-15'),
      });

      const benchmarks = await BenchmarkRepository.findByDateRange(
        'NIFTY50',
        tenantId,
        new Date('2024-05-01'),
        new Date('2024-06-30')
      );

      expect(benchmarks.length).toBeGreaterThanOrEqual(2);
    });

    it('should get benchmark stats', async () => {
      await BenchmarkRepository.create(mockBenchmarkData);
      await BenchmarkRepository.create({
        ...mockBenchmarkData,
        returnPercentage: 2.0,
        volatility: 0.16,
      });

      const stats = await BenchmarkRepository.getBenchmarkStats('NIFTY50', tenantId);
      expect(stats).toBeDefined();
      expect(stats.avgReturn).toBeGreaterThan(0);
      expect(stats.recordCount).toBeGreaterThanOrEqual(2);
    });

    it('should update benchmark', async () => {
      const created = await BenchmarkRepository.create(mockBenchmarkData);
      const updated = await BenchmarkRepository.update(created._id.toString(), tenantId, {
        returnPercentage: 2.5,
        volatility: 0.17,
      });

      expect(updated?.returnPercentage).toBe(2.5);
      expect(updated?.volatility).toBe(0.17);
    });

    it('should soft delete benchmark', async () => {
      const created = await BenchmarkRepository.create(mockBenchmarkData);
      const deleted = await BenchmarkRepository.softDelete(created._id.toString(), tenantId);

      expect(deleted?.deletedAt).toBeDefined();
      const found = await BenchmarkRepository.findById(created._id.toString(), tenantId);
      expect(found).toBeNull();
    });
  });

  describe('Benchmark Comparison Repository Operations', () => {
    it('should create and retrieve a comparison', async () => {
      const comparison = await BenchmarkComparisonRepository.create(mockComparisonData);
      expect(comparison).toBeDefined();
      expect(comparison.clientId).toBe('client-1');
      expect(comparison.alpha).toBe(0.01);
    });

    it('should find latest comparison', async () => {
      await BenchmarkComparisonRepository.create({
        ...mockComparisonData,
        date: new Date('2024-05-01'),
      });
      await BenchmarkComparisonRepository.create({
        ...mockComparisonData,
        date: new Date('2024-06-01'),
      });

      const latest = await BenchmarkComparisonRepository.getLatestComparison(
        'client-1',
        'NIFTY50',
        tenantId
      );

      expect(latest).toBeDefined();
      expect(latest?.date).toEqual(new Date('2024-06-01'));
    });

    it('should get comparison stats', async () => {
      await BenchmarkComparisonRepository.create(mockComparisonData);
      await BenchmarkComparisonRepository.create({
        ...mockComparisonData,
        outperformance: 0.008,
        alpha: 0.015,
      });

      const stats = await BenchmarkComparisonRepository.getComparisonStats(
        'client-1',
        'NIFTY50',
        tenantId
      );

      expect(stats).toBeDefined();
      expect(stats.avgOutperformance).toBeGreaterThan(0);
      expect(stats.recordCount).toBeGreaterThanOrEqual(2);
    });

    it('should get outperformance trend', async () => {
      await BenchmarkComparisonRepository.create({
        ...mockComparisonData,
        date: new Date(),
        period: 'DAILY',
      });

      const trend = await BenchmarkComparisonRepository.getOutperformanceTrend(
        'client-1',
        'NIFTY50',
        tenantId,
        90
      );

      expect(Array.isArray(trend)).toBe(true);
    });

    it('should get client benchmark analysis', async () => {
      await BenchmarkComparisonRepository.create(mockComparisonData);
      await BenchmarkComparisonRepository.create({
        ...mockComparisonData,
        benchmarkType: 'NIFTY100',
      });

      const analysis = await BenchmarkComparisonRepository.getClientBenchmarkAnalysis(
        'client-1',
        tenantId
      );

      expect(Array.isArray(analysis)).toBe(true);
      expect(analysis.length).toBeGreaterThanOrEqual(1);
    });

    it('should soft delete comparison', async () => {
      const created = await BenchmarkComparisonRepository.create(mockComparisonData);
      const deleted = await BenchmarkComparisonRepository.softDelete(
        created._id.toString(),
        tenantId
      );

      expect(deleted?.deletedAt).toBeDefined();
    });
  });

  describe('Benchmark Service Calculations', () => {
    it('should calculate volatility', async () => {
      const returns = [0.01, 0.02, -0.01, 0.015, 0.005];
      const volatility = await BenchmarkService.calculateVolatility(returns);
      expect(volatility).toBeGreaterThan(0);
    });

    it('should calculate sharpe ratio', async () => {
      const returns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const sharpeRatio = await BenchmarkService.calculateSharpeRatio(returns);
      expect(typeof sharpeRatio).toBe('number');
    });

    it('should calculate max drawdown', async () => {
      const returns = [0.1, 0.05, -0.15, 0.08, 0.03];
      const drawdown = await BenchmarkService.calculateMaxDrawdown(returns);
      expect(drawdown).toBeGreaterThanOrEqual(0);
    });

    it('should calculate beta', async () => {
      const portfolioReturns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const benchmarkReturns = [0.008, 0.015, 0.01, 0.008, 0.003];
      const beta = await BenchmarkService.calculateBeta(portfolioReturns, benchmarkReturns);
      expect(typeof beta).toBe('number');
    });

    it('should calculate alpha', async () => {
      const alpha = await BenchmarkService.calculateAlpha(0.15, 0.10, 1.2);
      expect(alpha).toBeCloseTo(0.044, 2);
    });

    it('should calculate correlation', async () => {
      const portfolioReturns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const benchmarkReturns = [0.008, 0.015, 0.01, 0.008, 0.003];
      const correlation = await BenchmarkService.calculateCorrelation(
        portfolioReturns,
        benchmarkReturns
      );
      expect(correlation).toBeGreaterThanOrEqual(-1);
      expect(correlation).toBeLessThanOrEqual(1);
    });

    it('should calculate tracking error', async () => {
      const portfolioReturns = [0.01, 0.02, 0.015, 0.01, 0.005];
      const benchmarkReturns = [0.008, 0.015, 0.01, 0.008, 0.003];
      const trackingError = await BenchmarkService.calculateTrackingError(
        portfolioReturns,
        benchmarkReturns
      );
      expect(trackingError).toBeGreaterThanOrEqual(0);
    });

    it('should calculate information ratio', async () => {
      const ir = await BenchmarkService.calculateInformationRatio(0.02, 0.05);
      expect(ir).toBe(0.4);
    });
  });

  describe('Benchmark Comparison', () => {
    it('should compare benchmarks and generate metrics', async () => {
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

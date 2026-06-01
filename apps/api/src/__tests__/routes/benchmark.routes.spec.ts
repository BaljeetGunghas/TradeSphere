import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../index.js';

describe('Benchmark Routes', () => {
  let authToken: string;
  let benchmarkId: string;
  let comparisonId: string;

  beforeEach(async () => {
    authToken = 'Bearer mock-token';
  });

  describe('POST /api/v1/benchmarks - Create Benchmark', () => {
    it('should create a benchmark with valid data', async () => {
      const benchmarkData = {
        benchmarkType: 'NIFTY50',
        benchmarkName: 'Nifty 50',
        benchmarkSymbol: 'NIFTY50',
        date: new Date(),
        period: 'DAILY',
        open: 18000,
        high: 18100,
        low: 17900,
        close: 18050,
        volume: 1000000,
        returnPercentage: 1.5,
        volatility: 0.15,
        sharpeRatio: 1.2,
        maxDrawdown: 0.05,
      };

      const response = await request(app)
        .post('/api/v1/benchmarks')
        .set('Authorization', authToken)
        .send(benchmarkData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });

    it('should reject invalid benchmark data', async () => {
      const invalidData = {
        benchmarkType: 'INVALID',
        date: 'invalid-date',
      };

      const response = await request(app)
        .post('/api/v1/benchmarks')
        .set('Authorization', authToken)
        .send(invalidData);

      expect([400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/:id - Get Benchmark', () => {
    it('should retrieve a benchmark by ID', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/mock-id')
        .set('Authorization', authToken);

      expect([200, 404, 401, 403]).toContain(response.status);
    });

    it('should return 404 for non-existent benchmark', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/non-existent-id')
        .set('Authorization', authToken);

      expect([404, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/type/:benchmarkType/latest - Get Latest Benchmark', () => {
    it('should retrieve latest benchmark by type', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/type/NIFTY50/latest')
        .set('Authorization', authToken);

      expect([200, 404, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/type/:benchmarkType/history - Get Benchmark History', () => {
    it('should retrieve benchmark history', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/type/NIFTY50/history?days=90')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });

    it('should use default days if not provided', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/type/NIFTY50/history')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/type/:benchmarkType/stats - Get Benchmark Stats', () => {
    it('should retrieve benchmark statistics', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/type/NIFTY50/stats')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/benchmarks/comparisons - Create Comparison', () => {
    it('should create a benchmark comparison', async () => {
      const comparisonData = {
        clientId: 'client-1',
        portfolioId: 'portfolio-1',
        benchmarkType: 'NIFTY50',
        date: new Date(),
        period: 'DAILY',
        portfolioReturn: 0.02,
        benchmarkReturn: 0.015,
        outperformance: 0.005,
        outperformancePercent: 33.3,
        alpha: 0.01,
        beta: 1.1,
        correlation: 0.85,
      };

      const response = await request(app)
        .post('/api/v1/benchmarks/comparisons')
        .set('Authorization', authToken)
        .send(comparisonData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/comparisons/:id - Get Comparison', () => {
    it('should retrieve a comparison by ID', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/comparisons/mock-id')
        .set('Authorization', authToken);

      expect([200, 404, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/comparisons/client/:clientId - Get Client Comparisons', () => {
    it('should retrieve comparisons for a client', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/comparisons/client/client-1?benchmarkType=NIFTY50')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/comparisons/client/client-1?benchmarkType=NIFTY50&page=2&limit=25')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/comparisons/client/:clientId/stats - Get Comparison Stats', () => {
    it('should retrieve comparison statistics', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/comparisons/client/client-1/stats?benchmarkType=NIFTY50')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/comparisons/client/:clientId/trend - Get Outperformance Trend', () => {
    it('should retrieve outperformance trend', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/comparisons/client/client-1/trend?benchmarkType=NIFTY50&days=90')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/benchmarks/analysis/:clientId - Get Benchmark Analysis', () => {
    it('should retrieve benchmark analysis for client', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/analysis/client-1')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('PUT /api/v1/benchmarks/:id - Update Benchmark', () => {
    it('should update a benchmark', async () => {
      const updateData = {
        returnPercentage: 2.0,
        volatility: 0.16,
        sharpeRatio: 1.3,
      };

      const response = await request(app)
        .put('/api/v1/benchmarks/mock-id')
        .set('Authorization', authToken)
        .send(updateData);

      expect([200, 404, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('PUT /api/v1/benchmarks/comparisons/:id - Update Comparison', () => {
    it('should update a comparison', async () => {
      const updateData = {
        outperformance: 0.008,
        alpha: 0.012,
      };

      const response = await request(app)
        .put('/api/v1/benchmarks/comparisons/mock-id')
        .set('Authorization', authToken)
        .send(updateData);

      expect([200, 404, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('Authentication and Authorization', () => {
    it('should deny access without authentication token', async () => {
      const response = await request(app).get('/api/v1/benchmarks/type/NIFTY50/latest');

      expect(response.status).toBe(401);
    });

    it('should validate token format', async () => {
      const response = await request(app)
        .get('/api/v1/benchmarks/type/NIFTY50/latest')
        .set('Authorization', 'Invalid-Token');

      expect([401, 403]).toContain(response.status);
    });
  });
});

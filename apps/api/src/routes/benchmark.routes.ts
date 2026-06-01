import { Router } from 'express';
import BenchmarkController from '../controllers/benchmark.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { asyncHandler } from '../utils/async-handler.js';

const benchmarkRouter = Router();

benchmarkRouter.use(authenticate);

// ============================================================================
// BENCHMARK ENDPOINTS
// ============================================================================

// Create benchmark (SUPER_ADMIN, ADMIN only)
benchmarkRouter.post(
  '/',
  authorize(['SUPER_ADMIN', 'ADMIN']),
  asyncHandler(BenchmarkController.createBenchmark)
);

// Get benchmark by ID (all authenticated users)
benchmarkRouter.get(
  '/:id',
  asyncHandler(BenchmarkController.getBenchmark)
);

// Get latest benchmark by type (all authenticated users)
benchmarkRouter.get(
  '/type/:benchmarkType/latest',
  asyncHandler(BenchmarkController.getLatestBenchmark)
);

// Get benchmark history (all authenticated users)
benchmarkRouter.get(
  '/type/:benchmarkType/history',
  asyncHandler(BenchmarkController.getBenchmarkHistory)
);

// Get all benchmarks with pagination (all authenticated users)
benchmarkRouter.get(
  '/type/:benchmarkType',
  asyncHandler(BenchmarkController.getAllBenchmarks)
);

// Get benchmark stats (all authenticated users)
benchmarkRouter.get(
  '/type/:benchmarkType/stats',
  asyncHandler(BenchmarkController.getBenchmarkStats)
);

// Update benchmark (SUPER_ADMIN, ADMIN only)
benchmarkRouter.put(
  '/:id',
  authorize(['SUPER_ADMIN', 'ADMIN']),
  asyncHandler(BenchmarkController.updateBenchmark)
);

// ============================================================================
// BENCHMARK COMPARISON ENDPOINTS
// ============================================================================

// Create comparison (ADMIN, SERVICE_PROVIDER for own clients)
benchmarkRouter.post(
  '/comparisons',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(BenchmarkController.createComparison)
);

// Get comparison by ID (CLIENT own, SERVICE_PROVIDER own clients, ADMIN/SUPER_ADMIN)
benchmarkRouter.get(
  '/comparisons/:id',
  asyncHandler(BenchmarkController.getComparison)
);

// Get client comparisons (CLIENT own, SERVICE_PROVIDER own clients, ADMIN/SUPER_ADMIN)
benchmarkRouter.get(
  '/comparisons/client/:clientId',
  asyncHandler(BenchmarkController.getClientComparisons)
);

// Get comparison stats (CLIENT own, SERVICE_PROVIDER own clients, ADMIN/SUPER_ADMIN)
benchmarkRouter.get(
  '/comparisons/client/:clientId/stats',
  asyncHandler(BenchmarkController.getComparisonStats)
);

// Get outperformance trend (CLIENT own, SERVICE_PROVIDER own clients, ADMIN/SUPER_ADMIN)
benchmarkRouter.get(
  '/comparisons/client/:clientId/trend',
  asyncHandler(BenchmarkController.getOutperformanceTrend)
);

// Get benchmark analysis for client (CLIENT own, SERVICE_PROVIDER own clients, ADMIN/SUPER_ADMIN)
benchmarkRouter.get(
  '/analysis/:clientId',
  asyncHandler(BenchmarkController.getBenchmarkAnalysis)
);

// Update comparison (ADMIN, SERVICE_PROVIDER for own clients)
benchmarkRouter.put(
  '/comparisons/:id',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(BenchmarkController.updateComparison)
);

export default benchmarkRouter;

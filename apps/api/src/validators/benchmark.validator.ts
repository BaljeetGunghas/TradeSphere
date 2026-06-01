import { z } from 'zod';

export const benchmarkTypeEnum = z.enum([
  'NIFTY50',
  'NIFTY100',
  'NIFTY500',
  'BANKNIFTY',
  'FINNIFTY',
  'MIDCAP100',
  'SMALLCAP100',
  'CUSTOM',
]);

export const periodEnum = z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY']);

export const createBenchmarkSchema = z.object({
  benchmarkType: benchmarkTypeEnum,
  benchmarkName: z.string().optional(),
  benchmarkSymbol: z.string().optional(),
  date: z.coerce.date(),
  period: periodEnum,
  open: z.number().positive(),
  high: z.number().positive(),
  low: z.number().positive(),
  close: z.number().positive(),
  volume: z.number().nonnegative().default(0),
  returnPercentage: z.number().default(0),
  xirr: z.number().default(0),
  cagr: z.number().default(0),
  volatility: z.number().default(0),
  sharpeRatio: z.number().default(0),
  maxDrawdown: z.number().default(0),
  constituents: z.number().optional(),
  metadata: z.record(z.any()).optional(),
});

export const updateBenchmarkSchema = createBenchmarkSchema.partial();

export const createBenchmarkComparisonSchema = z.object({
  clientId: z.string(),
  portfolioId: z.string(),
  benchmarkType: benchmarkTypeEnum,
  benchmarkSymbol: z.string().optional(),
  date: z.coerce.date(),
  period: periodEnum,
  portfolioReturn: z.number(),
  benchmarkReturn: z.number(),
  outperformance: z.number().default(0),
  outperformancePercent: z.number().default(0),
  portfolioVolatility: z.number().default(0),
  benchmarkVolatility: z.number().default(0),
  portfolioSharpe: z.number().default(0),
  benchmarkSharpe: z.number().default(0),
  sharpeOutperformance: z.number().default(0),
  portfolioDrawdown: z.number().default(0),
  benchmarkDrawdown: z.number().default(0),
  beta: z.number().default(0),
  alpha: z.number().default(0),
  correlation: z.number().default(0),
  trackingError: z.number().default(0),
  informationRatio: z.number().default(0),
  metadata: z.record(z.any()).optional(),
});

export const updateBenchmarkComparisonSchema = createBenchmarkComparisonSchema.partial();

export const getBenchmarkHistorySchema = z.object({
  benchmarkType: benchmarkTypeEnum,
  days: z.coerce.number().int().positive().default(365),
});

export const getBenchmarkComparisonSchema = z.object({
  clientId: z.string(),
  benchmarkType: benchmarkTypeEnum,
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(50),
});

export const getOutperformanceTrendSchema = z.object({
  clientId: z.string(),
  benchmarkType: benchmarkTypeEnum,
  days: z.coerce.number().int().positive().default(90),
});

type CreateBenchmark = z.infer<typeof createBenchmarkSchema>;
type UpdateBenchmark = z.infer<typeof updateBenchmarkSchema>;
type CreateBenchmarkComparison = z.infer<typeof createBenchmarkComparisonSchema>;
type UpdateBenchmarkComparison = z.infer<typeof updateBenchmarkComparisonSchema>;

export { CreateBenchmark, UpdateBenchmark, CreateBenchmarkComparison, UpdateBenchmarkComparison };

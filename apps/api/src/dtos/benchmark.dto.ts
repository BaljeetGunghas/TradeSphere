export class CreateBenchmarkRequest {
  benchmarkType: 'NIFTY50' | 'NIFTY100' | 'NIFTY500' | 'BANKNIFTY' | 'FINNIFTY' | 'MIDCAP100' | 'SMALLCAP100' | 'CUSTOM';
  benchmarkName?: string;
  benchmarkSymbol?: string;
  date: Date;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  returnPercentage?: number;
  xirr?: number;
  cagr?: number;
  volatility?: number;
  sharpeRatio?: number;
  maxDrawdown?: number;
  constituents?: number;
  metadata?: Record<string, any>;
}

export class BenchmarkResponse {
  _id: string;
  benchmarkType: string;
  benchmarkName?: string;
  benchmarkSymbol?: string;
  date: Date;
  period: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  returnPercentage: number;
  xirr: number;
  cagr: number;
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
  constituents?: number;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateBenchmarkComparisonRequest {
  clientId: string;
  portfolioId: string;
  benchmarkType: 'NIFTY50' | 'NIFTY100' | 'NIFTY500' | 'BANKNIFTY' | 'FINNIFTY' | 'MIDCAP100' | 'SMALLCAP100' | 'CUSTOM';
  benchmarkSymbol?: string;
  date: Date;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  portfolioReturn: number;
  benchmarkReturn: number;
  outperformance?: number;
  outperformancePercent?: number;
  portfolioVolatility?: number;
  benchmarkVolatility?: number;
  portfolioSharpe?: number;
  benchmarkSharpe?: number;
  sharpeOutperformance?: number;
  portfolioDrawdown?: number;
  benchmarkDrawdown?: number;
  beta?: number;
  alpha?: number;
  correlation?: number;
  trackingError?: number;
  informationRatio?: number;
  metadata?: Record<string, any>;
}

export class BenchmarkComparisonResponse {
  _id: string;
  clientId: string;
  portfolioId: string;
  benchmarkType: string;
  benchmarkSymbol?: string;
  date: Date;
  period: string;
  portfolioReturn: number;
  benchmarkReturn: number;
  outperformance: number;
  outperformancePercent: number;
  portfolioVolatility: number;
  benchmarkVolatility: number;
  portfolioSharpe: number;
  benchmarkSharpe: number;
  sharpeOutperformance: number;
  portfolioDrawdown: number;
  benchmarkDrawdown: number;
  beta: number;
  alpha: number;
  correlation: number;
  trackingError: number;
  informationRatio: number;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export class BenchmarkStatsResponse {
  avgReturn: number;
  maxReturn: number;
  minReturn: number;
  avgVolatility: number;
  avgSharpe: number;
  minDrawdown: number;
  recordCount: number;
}

export class ComparisonStatsResponse {
  avgOutperformance: number;
  maxOutperformance: number;
  minOutperformance: number;
  avgAlpha: number;
  avgBeta: number;
  avgSharpeOutperformance: number;
  avgInformationRatio: number;
  recordCount: number;
}

export class OutperformanceTrendResponse {
  date: Date;
  outperformance: number;
  alpha: number;
  beta: number;
  informationRatio: number;
}

export class BenchmarkAnalysisResponse {
  benchmarkType: string;
  latestComparison: BenchmarkComparisonResponse;
  avgOutperformance: number;
  avgAlpha: number;
  avgBeta: number;
  recordCount: number;
}

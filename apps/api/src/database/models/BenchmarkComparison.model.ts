import mongoose, { Document, Schema } from 'mongoose';

export interface IBenchmarkComparison extends Document {
  _id: string;
  clientId: string;
  portfolioId: string;
  benchmarkType: string;
  benchmarkSymbol?: string;
  date: Date;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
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
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const benchmarkComparisonSchema = new Schema<IBenchmarkComparison>(
  {
    clientId: {
      type: String,
      required: true,
      index: true,
    },
    portfolioId: {
      type: String,
      required: true,
      index: true,
    },
    benchmarkType: {
      type: String,
      required: true,
      index: true,
    },
    benchmarkSymbol: {
      type: String,
      default: null,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    period: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'],
      required: true,
    },
    portfolioReturn: { type: Number, required: true },
    benchmarkReturn: { type: Number, required: true },
    outperformance: { type: Number, default: 0 },
    outperformancePercent: { type: Number, default: 0 },
    portfolioVolatility: { type: Number, default: 0 },
    benchmarkVolatility: { type: Number, default: 0 },
    portfolioSharpe: { type: Number, default: 0 },
    benchmarkSharpe: { type: Number, default: 0 },
    sharpeOutperformance: { type: Number, default: 0 },
    portfolioDrawdown: { type: Number, default: 0 },
    benchmarkDrawdown: { type: Number, default: 0 },
    beta: { type: Number, default: 0 },
    alpha: { type: Number, default: 0 },
    correlation: { type: Number, default: 0 },
    trackingError: { type: Number, default: 0 },
    informationRatio: { type: Number, default: 0 },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'benchmark_comparisons',
  }
);

benchmarkComparisonSchema.index({ clientId: 1, benchmarkType: 1, date: -1, deletedAt: 1 });
benchmarkComparisonSchema.index({ portfolioId: 1, benchmarkType: 1, date: -1, deletedAt: 1 });

export default mongoose.model<IBenchmarkComparison>('BenchmarkComparison', benchmarkComparisonSchema);

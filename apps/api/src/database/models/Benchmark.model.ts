import mongoose, { Document, Schema } from 'mongoose';

export interface IBenchmark extends Document {
  _id: string;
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
  returnPercentage: number;
  xirr: number;
  cagr: number;
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
  constituents?: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const benchmarkSchema = new Schema<IBenchmark>(
  {
    benchmarkType: {
      type: String,
      enum: ['NIFTY50', 'NIFTY100', 'NIFTY500', 'BANKNIFTY', 'FINNIFTY', 'MIDCAP100', 'SMALLCAP100', 'CUSTOM'],
      required: true,
      index: true,
    },
    benchmarkName: {
      type: String,
      default: null,
    },
    benchmarkSymbol: {
      type: String,
      default: null,
      index: true,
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
    open: { type: Number, required: true },
    high: { type: Number, required: true },
    low: { type: Number, required: true },
    close: { type: Number, required: true },
    volume: { type: Number, default: 0 },
    returnPercentage: { type: Number, default: 0 },
    xirr: { type: Number, default: 0 },
    cagr: { type: Number, default: 0 },
    volatility: { type: Number, default: 0 },
    sharpeRatio: { type: Number, default: 0 },
    maxDrawdown: { type: Number, default: 0 },
    constituents: { type: Number, default: 0 },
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
    collection: 'benchmarks',
  }
);

benchmarkSchema.index({ benchmarkType: 1, date: -1, period: 1, deletedAt: 1 });
benchmarkSchema.index({ benchmarkType: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IBenchmark>('Benchmark', benchmarkSchema);

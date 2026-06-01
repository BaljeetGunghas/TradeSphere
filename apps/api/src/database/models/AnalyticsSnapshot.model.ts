import mongoose, { Document, Schema } from 'mongoose';

export interface IAnalyticsSnapshot extends Document {
  _id: string;
  userId?: string;
  clientId?: string;
  providerId?: string;
  portfolioId?: string;
  date: Date;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  capital: number;
  marketValue: number;
  investedCapital: number;
  realizedPnL: number;
  unrealizedPnL: number;
  totalPnL: number;
  returnPercentage: number;
  xirr: number;
  cagr: number;
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  treynorRatio: number;
  beta: number;
  alpha: number;
  maxDrawdown: number;
  avgDrawdown: number;
  volatility: number;
  winRate: number;
  lossRate: number;
  profitFactor: number;
  expectancy: number;
  recoveryFactor: number;
  avgWinningTrade: number;
  avgLosingTrade: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  largestWin: number;
  largestLoss: number;
  consecutiveWins: number;
  consecutiveLosses: number;
  riskScore: number;
  consistencyScore: number;
  riskAdjustedReturn: number;
  instrumentCount: number;
  sectorCount: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const analyticsSnapshotSchema = new Schema<IAnalyticsSnapshot>(
  {
    userId: {
      type: String,
      default: null,
      index: true,
    },
    clientId: {
      type: String,
      default: null,
      index: true,
    },
    providerId: {
      type: String,
      default: null,
      index: true,
    },
    portfolioId: {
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
    capital: { type: Number, default: 0 },
    marketValue: { type: Number, default: 0 },
    investedCapital: { type: Number, default: 0 },
    realizedPnL: { type: Number, default: 0 },
    unrealizedPnL: { type: Number, default: 0 },
    totalPnL: { type: Number, default: 0 },
    returnPercentage: { type: Number, default: 0 },
    xirr: { type: Number, default: 0 },
    cagr: { type: Number, default: 0 },
    sharpeRatio: { type: Number, default: 0 },
    sortinoRatio: { type: Number, default: 0 },
    calmarRatio: { type: Number, default: 0 },
    treynorRatio: { type: Number, default: 0 },
    beta: { type: Number, default: 0 },
    alpha: { type: Number, default: 0 },
    maxDrawdown: { type: Number, default: 0 },
    avgDrawdown: { type: Number, default: 0 },
    volatility: { type: Number, default: 0 },
    winRate: { type: Number, default: 0 },
    lossRate: { type: Number, default: 0 },
    profitFactor: { type: Number, default: 0 },
    expectancy: { type: Number, default: 0 },
    recoveryFactor: { type: Number, default: 0 },
    avgWinningTrade: { type: Number, default: 0 },
    avgLosingTrade: { type: Number, default: 0 },
    totalTrades: { type: Number, default: 0 },
    winningTrades: { type: Number, default: 0 },
    losingTrades: { type: Number, default: 0 },
    largestWin: { type: Number, default: 0 },
    largestLoss: { type: Number, default: 0 },
    consecutiveWins: { type: Number, default: 0 },
    consecutiveLosses: { type: Number, default: 0 },
    riskScore: { type: Number, default: 0 },
    consistencyScore: { type: Number, default: 0 },
    riskAdjustedReturn: { type: Number, default: 0 },
    instrumentCount: { type: Number, default: 0 },
    sectorCount: { type: Number, default: 0 },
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
    collection: 'analytics_snapshots',
  }
);

analyticsSnapshotSchema.index({ clientId: 1, date: -1, period: 1, deletedAt: 1 });
analyticsSnapshotSchema.index({ portfolioId: 1, date: -1, deletedAt: 1 });
analyticsSnapshotSchema.index({ providerId: 1, date: -1, deletedAt: 1 });

export default mongoose.model<IAnalyticsSnapshot>('AnalyticsSnapshot', analyticsSnapshotSchema);

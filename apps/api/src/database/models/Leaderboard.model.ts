import mongoose, { Document, Schema } from 'mongoose';

export interface ILeaderboard extends Document {
  _id: string;
  leaderboardType: 'CLIENT_RETURNS' | 'CLIENT_RISK_ADJUSTED' | 'PROVIDER_RETURNS' | 'PROVIDER_CLIENTS' | 'CONSISTENCY' | 'RECOVERY';
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'ALL_TIME';
  rank: number;
  userId?: string;
  clientId?: string;
  providerId?: string;
  score: number;
  returnPercentage: number;
  riskAdjustedReturn: number;
  consistencyScore: number;
  winRate: number;
  drawdown: number;
  totalTrades: number;
  sharpeRatio: number;
  portfolioCount?: number;
  clientCount?: number;
  isActive: boolean;
  previousRank?: number;
  rankChange?: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const leaderboardSchema = new Schema<ILeaderboard>(
  {
    leaderboardType: {
      type: String,
      enum: ['CLIENT_RETURNS', 'CLIENT_RISK_ADJUSTED', 'PROVIDER_RETURNS', 'PROVIDER_CLIENTS', 'CONSISTENCY', 'RECOVERY'],
      required: true,
      index: true,
    },
    period: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'ALL_TIME'],
      required: true,
      index: true,
    },
    rank: {
      type: Number,
      required: true,
      index: true,
    },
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
    score: {
      type: Number,
      required: true,
      index: true,
    },
    returnPercentage: { type: Number, default: 0 },
    riskAdjustedReturn: { type: Number, default: 0 },
    consistencyScore: { type: Number, default: 0 },
    winRate: { type: Number, default: 0 },
    drawdown: { type: Number, default: 0 },
    totalTrades: { type: Number, default: 0 },
    sharpeRatio: { type: Number, default: 0 },
    portfolioCount: { type: Number, default: 0 },
    clientCount: { type: Number, default: 0 },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    previousRank: { type: Number, default: null },
    rankChange: { type: Number, default: null },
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
    collection: 'leaderboards',
  }
);

leaderboardSchema.index({ leaderboardType: 1, period: 1, rank: 1, deletedAt: 1 });
leaderboardSchema.index({ clientId: 1, leaderboardType: 1, period: 1, deletedAt: 1 });
leaderboardSchema.index({ providerId: 1, leaderboardType: 1, period: 1, deletedAt: 1 });

export default mongoose.model<ILeaderboard>('Leaderboard', leaderboardSchema);

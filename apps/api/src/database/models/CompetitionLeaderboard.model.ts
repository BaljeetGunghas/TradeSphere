import mongoose, { Document, Schema } from 'mongoose';

export interface ICompetitionLeaderboard extends Document {
  _id: string;
  competitionId: string;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';
  date: Date;
  periodStart: Date;
  periodEnd: Date;
  rank: number;
  clientId: string;
  providerId?: string;
  pnL: number;
  pnlPercent: number;
  riskAdjustedReturn: number;
  consistency: number;
  winRate: number;
  trades: number;
  winningTrades: number;
  losingTrades: number;
  sharpeRatio: number;
  maxDrawdown: number;
  score: number;
  previousRank?: number;
  rankChange?: number;
  badges: string[];
  points: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const competitionLeaderboardSchema = new Schema<ICompetitionLeaderboard>(
  {
    competitionId: {
      type: String,
      required: true,
      index: true,
    },
    period: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY'],
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    periodStart: {
      type: Date,
      required: true,
    },
    periodEnd: {
      type: Date,
      required: true,
    },
    rank: {
      type: Number,
      required: true,
      index: true,
    },
    clientId: {
      type: String,
      required: true,
      index: true,
    },
    providerId: {
      type: String,
      default: null,
    },
    pnL: {
      type: Number,
      required: true,
    },
    pnlPercent: {
      type: Number,
      required: true,
    },
    riskAdjustedReturn: {
      type: Number,
      default: 0,
    },
    consistency: {
      type: Number,
      default: 0,
    },
    winRate: {
      type: Number,
      default: 0,
    },
    trades: {
      type: Number,
      default: 0,
    },
    winningTrades: {
      type: Number,
      default: 0,
    },
    losingTrades: {
      type: Number,
      default: 0,
    },
    sharpeRatio: {
      type: Number,
      default: 0,
    },
    maxDrawdown: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      required: true,
    },
    previousRank: {
      type: Number,
      default: null,
    },
    rankChange: {
      type: Number,
      default: 0,
    },
    badges: {
      type: [String],
      default: [],
    },
    points: {
      type: Number,
      default: 0,
    },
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
    collection: 'competition_leaderboards',
  }
);

competitionLeaderboardSchema.index({
  competitionId: 1,
  period: 1,
  rank: 1,
  date: -1,
  deletedAt: 1,
});
competitionLeaderboardSchema.index({
  competitionId: 1,
  period: 1,
  clientId: 1,
  date: -1,
  deletedAt: 1,
});

export default mongoose.model<ICompetitionLeaderboard>(
  'CompetitionLeaderboard',
  competitionLeaderboardSchema
);

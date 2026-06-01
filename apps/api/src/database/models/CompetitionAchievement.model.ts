import mongoose, { Document, Schema } from 'mongoose';

export interface ICompetitionAchievement extends Document {
  _id: string;
  competitionId: string;
  clientId: string;
  providerId?: string;
  achievementType:
    | 'FIRST_TRADE'
    | 'PROFIT_TARGET'
    | 'LOSS_CONTROL'
    | 'STREAK'
    | 'VOLUME'
    | 'CONSISTENCY'
    | 'RISK_MANAGEMENT'
    | 'MARKET_MASTERY';
  title: string;
  description?: string;
  icon?: string;
  criteria?: {
    metric: string;
    threshold: number;
    achieved: boolean;
    achievedValue?: number;
  };
  points: number;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  unlockedAt: Date;
  expiresAt?: Date;
  progress?: number;
  progressTarget?: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const competitionAchievementSchema = new Schema<ICompetitionAchievement>(
  {
    competitionId: {
      type: String,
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
    achievementType: {
      type: String,
      enum: [
        'FIRST_TRADE',
        'PROFIT_TARGET',
        'LOSS_CONTROL',
        'STREAK',
        'VOLUME',
        'CONSISTENCY',
        'RISK_MANAGEMENT',
        'MARKET_MASTERY',
      ],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: null,
    },
    icon: {
      type: String,
      default: null,
    },
    criteria: {
      type: {
        metric: String,
        threshold: Number,
        achieved: Boolean,
        achievedValue: Number,
      },
      default: null,
    },
    points: {
      type: Number,
      default: 0,
    },
    tier: {
      type: String,
      enum: ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'],
      default: 'BRONZE',
    },
    unlockedAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    progress: {
      type: Number,
      default: 0,
    },
    progressTarget: {
      type: Number,
      default: null,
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
    collection: 'competition_achievements',
  }
);

competitionAchievementSchema.index({
  competitionId: 1,
  clientId: 1,
  achievementType: 1,
  deletedAt: 1,
});
competitionAchievementSchema.index({
  clientId: 1,
  tier: 1,
  unlockedAt: -1,
  deletedAt: 1,
});

export default mongoose.model<ICompetitionAchievement>(
  'CompetitionAchievement',
  competitionAchievementSchema
);

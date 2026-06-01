import mongoose, { Document, Schema } from 'mongoose';

export interface ICompetitionReward extends Document {
  _id: string;
  competitionId: string;
  clientId: string;
  providerId?: string;
  rewardType: 'BADGE' | 'POINTS' | 'CERTIFICATE' | 'PRIZE';
  rankingType: 'PNL' | 'RISK_ADJUSTED' | 'CONSISTENCY' | 'WIN_RATE';
  rank: number;
  rank_period: 'OVERALL' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';
  badge?: {
    name: string;
    icon?: string;
    description?: string;
  };
  points: number;
  prize?: {
    amount: number;
    currency?: string;
    status: 'PENDING' | 'AWARDED' | 'CLAIMED';
    awardedAt?: Date;
    claimedAt?: Date;
  };
  certificate?: {
    template?: string;
    issueDate?: Date;
    downloadUrl?: string;
  };
  earnedAt: Date;
  expiresAt?: Date;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const competitionRewardSchema = new Schema<ICompetitionReward>(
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
    rewardType: {
      type: String,
      enum: ['BADGE', 'POINTS', 'CERTIFICATE', 'PRIZE'],
      required: true,
      index: true,
    },
    rankingType: {
      type: String,
      enum: ['PNL', 'RISK_ADJUSTED', 'CONSISTENCY', 'WIN_RATE'],
      required: true,
    },
    rank: {
      type: Number,
      required: true,
    },
    rank_period: {
      type: String,
      enum: ['OVERALL', 'DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY'],
      default: 'OVERALL',
    },
    badge: {
      type: {
        name: String,
        icon: String,
        description: String,
      },
      default: null,
    },
    points: {
      type: Number,
      default: 0,
    },
    prize: {
      type: {
        amount: Number,
        currency: String,
        status: {
          type: String,
          enum: ['PENDING', 'AWARDED', 'CLAIMED'],
          default: 'PENDING',
        },
        awardedAt: Date,
        claimedAt: Date,
      },
      default: null,
    },
    certificate: {
      type: {
        template: String,
        issueDate: Date,
        downloadUrl: String,
      },
      default: null,
    },
    earnedAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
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
    collection: 'competition_rewards',
  }
);

competitionRewardSchema.index({
  competitionId: 1,
  clientId: 1,
  rewardType: 1,
  deletedAt: 1,
});
competitionRewardSchema.index({
  clientId: 1,
  rewardType: 1,
  earnedAt: -1,
  deletedAt: 1,
});

export default mongoose.model<ICompetitionReward>(
  'CompetitionReward',
  competitionRewardSchema
);

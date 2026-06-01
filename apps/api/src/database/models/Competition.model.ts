import mongoose, { Document, Schema } from 'mongoose';

export interface ICompetition extends Document {
  _id: string;
  name: string;
  description?: string;
  type: 'PUBLIC' | 'PRIVATE' | 'PROVIDER' | 'COMPANY_WIDE';
  competitionStatus: 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'ARCHIVED';
  createdBy: string;
  providerId?: string;
  startDate: Date;
  endDate: Date;
  minParticipants?: number;
  maxParticipants?: number;
  entryFee?: number;
  prizePool?: number;
  scoringMethod: 'PNL' | 'RISK_ADJUSTED' | 'CONSISTENCY' | 'WIN_RATE' | 'HYBRID';
  leaderboardTypes: Array<'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY'>;
  allowedInstruments?: string[];
  allowedOrderTypes?: string[];
  restrictions?: {
    maxTradesPerDay?: number;
    minOrderValue?: number;
    maxOrderValue?: number;
    allowShortSelling?: boolean;
    allowOptions?: boolean;
    allowFutures?: boolean;
  };
  invitedClientIds?: string[];
  participantCount: number;
  totalPrizePool: number;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, any>;
  tenantId: string;
  deletedAt?: Date;
}

const competitionSchema = new Schema<ICompetition>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
      default: null,
    },
    type: {
      type: String,
      enum: ['PUBLIC', 'PRIVATE', 'PROVIDER', 'COMPANY_WIDE'],
      required: true,
      index: true,
    },
    competitionStatus: {
      type: String,
      enum: ['DRAFT', 'ACTIVE', 'CLOSED', 'ARCHIVED'],
      default: 'DRAFT',
      index: true,
    },
    createdBy: {
      type: String,
      required: true,
      index: true,
    },
    providerId: {
      type: String,
      default: null,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
      index: true,
    },
    endDate: {
      type: Date,
      required: true,
      index: true,
    },
    minParticipants: {
      type: Number,
      default: null,
    },
    maxParticipants: {
      type: Number,
      default: null,
    },
    entryFee: {
      type: Number,
      default: 0,
    },
    prizePool: {
      type: Number,
      default: 0,
    },
    scoringMethod: {
      type: String,
      enum: ['PNL', 'RISK_ADJUSTED', 'CONSISTENCY', 'WIN_RATE', 'HYBRID'],
      default: 'PNL',
    },
    leaderboardTypes: {
      type: [String],
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY'],
      default: ['DAILY', 'WEEKLY', 'MONTHLY'],
    },
    allowedInstruments: {
      type: [String],
      default: [],
    },
    allowedOrderTypes: {
      type: [String],
      default: ['MARKET', 'LIMIT', 'STOP'],
    },
    restrictions: {
      type: Schema.Types.Mixed,
      default: {
        maxTradesPerDay: null,
        minOrderValue: null,
        maxOrderValue: null,
        allowShortSelling: true,
        allowOptions: false,
        allowFutures: false,
      },
    },
    invitedClientIds: {
      type: [String],
      default: [],
    },
    participantCount: {
      type: Number,
      default: 0,
    },
    totalPrizePool: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['UPCOMING', 'ONGOING', 'COMPLETED'],
      default: 'UPCOMING',
      index: true,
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
    collection: 'competitions',
  }
);

competitionSchema.index({ type: 1, status: 1, startDate: -1, deletedAt: 1 });
competitionSchema.index({ createdBy: 1, tenantId: 1, deletedAt: 1 });
competitionSchema.index({ providerId: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<ICompetition>('Competition', competitionSchema);

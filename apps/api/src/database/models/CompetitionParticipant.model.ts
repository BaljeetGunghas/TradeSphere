import mongoose, { Document, Schema } from 'mongoose';

export interface ICompetitionParticipant extends Document {
  _id: string;
  competitionId: string;
  clientId: string;
  joinedAt: Date;
  status: 'ACTIVE' | 'DISQUALIFIED' | 'WITHDRAWN' | 'COMPLETED';
  initialCapital: number;
  currentCapital: number;
  totalPnL: number;
  pnlPercent: number;
  riskScore: number;
  consistency: number;
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  maxDrawdown: number;
  lastTradeTime?: Date;
  disqualificationReason?: string;
  disqualifiedAt?: Date;
  withdrawnAt?: Date;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const competitionParticipantSchema = new Schema<ICompetitionParticipant>(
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
    joinedAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'DISQUALIFIED', 'WITHDRAWN', 'COMPLETED'],
      default: 'ACTIVE',
      index: true,
    },
    initialCapital: {
      type: Number,
      required: true,
    },
    currentCapital: {
      type: Number,
      required: true,
    },
    totalPnL: {
      type: Number,
      default: 0,
    },
    pnlPercent: {
      type: Number,
      default: 0,
    },
    riskScore: {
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
    totalTrades: {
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
    averageWin: {
      type: Number,
      default: 0,
    },
    averageLoss: {
      type: Number,
      default: 0,
    },
    profitFactor: {
      type: Number,
      default: 0,
    },
    maxDrawdown: {
      type: Number,
      default: 0,
    },
    lastTradeTime: {
      type: Date,
      default: null,
    },
    disqualificationReason: {
      type: String,
      default: null,
    },
    disqualifiedAt: {
      type: Date,
      default: null,
    },
    withdrawnAt: {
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
    collection: 'competition_participants',
  }
);

competitionParticipantSchema.index({
  competitionId: 1,
  status: 1,
  totalPnL: -1,
  deletedAt: 1,
});
competitionParticipantSchema.index({ clientId: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<ICompetitionParticipant>(
  'CompetitionParticipant',
  competitionParticipantSchema
);

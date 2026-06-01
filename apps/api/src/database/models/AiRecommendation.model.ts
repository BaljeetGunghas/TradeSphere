import mongoose, { Document, Schema } from 'mongoose';

export interface IAiRecommendation extends Document {
  _id: string;
  clientId: string;
  providerId: string;
  recommendationType: 'COURSE' | 'PROVIDER' | 'COMPETITION' | 'WATCHLIST' | 'INSTRUMENT' | 'STRATEGY' | 'RISK_ACTION' | 'PORTFOLIO_ACTION';
  targetId: string;
  targetType: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  score: number;
  reasons: string[];
  estimatedImpact?: {
    returnPotential?: number;
    riskReduction?: number;
    timeframe?: string;
  };
  status: 'NEW' | 'VIEWED' | 'ACCEPTED' | 'REJECTED' | 'IMPLEMENTED';
  viewedAt?: Date;
  actionTakenAt?: Date;
  feedback?: string;
  generatedAt: Date;
  expiresAt?: Date;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const aiRecommendationSchema = new Schema<IAiRecommendation>(
  {
    clientId: {
      type: String,
      required: true,
      index: true,
    },
    providerId: {
      type: String,
      required: true,
      index: true,
    },
    recommendationType: {
      type: String,
      enum: ['COURSE', 'PROVIDER', 'COMPETITION', 'WATCHLIST', 'INSTRUMENT', 'STRATEGY', 'RISK_ACTION', 'PORTFOLIO_ACTION'],
      required: true,
      index: true,
    },
    targetId: {
      type: String,
      required: true,
    },
    targetType: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    reasons: {
      type: [String],
      default: [],
    },
    estimatedImpact: {
      type: {
        returnPotential: Number,
        riskReduction: Number,
        timeframe: String,
      },
      default: {},
    },
    status: {
      type: String,
      enum: ['NEW', 'VIEWED', 'ACCEPTED', 'REJECTED', 'IMPLEMENTED'],
      default: 'NEW',
      index: true,
    },
    viewedAt: {
      type: Date,
      default: null,
    },
    actionTakenAt: {
      type: Date,
      default: null,
    },
    feedback: {
      type: String,
      default: null,
    },
    generatedAt: {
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
    collection: 'ai_recommendations',
  }
);

aiRecommendationSchema.index({
  clientId: 1,
  recommendationType: 1,
  status: 1,
  tenantId: 1,
  deletedAt: 1,
});
aiRecommendationSchema.index({ generatedAt: -1, score: -1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IAiRecommendation>('AiRecommendation', aiRecommendationSchema);

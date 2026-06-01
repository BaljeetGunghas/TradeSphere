import mongoose, { Document, Schema } from 'mongoose';

export interface IAiInsight extends Document {
  _id: string;
  clientId: string;
  providerId: string;
  insightType:
    | 'PORTFOLIO_OVEREXPOSURE'
    | 'SECTOR_CONCENTRATION'
    | 'RISK_WARNING'
    | 'PERFORMANCE_TREND'
    | 'BEHAVIORAL_ANALYSIS'
    | 'WINNING_PATTERN'
    | 'LOSS_PATTERN'
    | 'TRADE_TIMING'
    | 'MARKET_OPPORTUNITY'
    | 'LEARNING_GAP'
    | 'COMPETITION_OPPORTUNITY';
  title: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  confidence: number;
  actionItems?: string[];
  generatedAt: Date;
  expiresAt?: Date;
  isActive: boolean;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const aiInsightSchema = new Schema<IAiInsight>(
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
    insightType: {
      type: String,
      enum: [
        'PORTFOLIO_OVEREXPOSURE',
        'SECTOR_CONCENTRATION',
        'RISK_WARNING',
        'PERFORMANCE_TREND',
        'BEHAVIORAL_ANALYSIS',
        'WINNING_PATTERN',
        'LOSS_PATTERN',
        'TRADE_TIMING',
        'MARKET_OPPORTUNITY',
        'LEARNING_GAP',
        'COMPETITION_OPPORTUNITY',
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
      required: true,
    },
    severity: {
      type: String,
      enum: ['INFO', 'WARNING', 'CRITICAL'],
      default: 'INFO',
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.8,
    },
    actionItems: {
      type: [String],
      default: [],
    },
    generatedAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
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
    collection: 'ai_insights',
  }
);

aiInsightSchema.index({ clientId: 1, insightType: 1, severity: 1, isActive: 1, tenantId: 1, deletedAt: 1 });
aiInsightSchema.index({ generatedAt: -1, isActive: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IAiInsight>('AiInsight', aiInsightSchema);

import mongoose, { Document, Schema } from 'mongoose';

export interface IAiConversation extends Document {
  _id: string;
  userId: string;
  clientId?: string;
  providerId?: string;
  type: 'GENERAL' | 'PORTFOLIO_ANALYSIS' | 'RISK_ANALYSIS' | 'TRADING_ADVICE' | 'LEARNING' | 'COMPETITION';
  title: string;
  provider: 'OPENAI' | 'CLAUDE' | 'GEMINI' | 'MOCK';
  model: string;
  status: 'ACTIVE' | 'ARCHIVED';
  messageCount: number;
  totalTokens: number;
  estimatedCost: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const aiConversationSchema = new Schema<IAiConversation>(
  {
    userId: {
      type: String,
      required: true,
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
    type: {
      type: String,
      enum: ['GENERAL', 'PORTFOLIO_ANALYSIS', 'RISK_ANALYSIS', 'TRADING_ADVICE', 'LEARNING', 'COMPETITION'],
      default: 'GENERAL',
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    provider: {
      type: String,
      enum: ['OPENAI', 'CLAUDE', 'GEMINI', 'MOCK'],
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'ARCHIVED'],
      default: 'ACTIVE',
    },
    messageCount: {
      type: Number,
      default: 0,
    },
    totalTokens: {
      type: Number,
      default: 0,
    },
    estimatedCost: {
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
    collection: 'ai_conversations',
  }
);

aiConversationSchema.index({ userId: 1, type: 1, tenantId: 1, deletedAt: 1 });
aiConversationSchema.index({ clientId: 1, providerId: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IAiConversation>('AiConversation', aiConversationSchema);

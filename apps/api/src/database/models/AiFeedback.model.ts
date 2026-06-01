import mongoose, { Document, Schema } from 'mongoose';

export interface IAiFeedback extends Document {
  _id: string;
  userId: string;
  conversationId?: string;
  recommendationId?: string;
  insightId?: string;
  feedbackType: 'HELPFUL' | 'UNHELPFUL' | 'INACCURATE' | 'MISLEADING' | 'EXCELLENT';
  rating: number;
  comment?: string;
  accuracy?: number;
  relevance?: number;
  usefulness?: number;
  followedRecommendation: boolean;
  result?: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const aiFeedbackSchema = new Schema<IAiFeedback>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    conversationId: {
      type: String,
      default: null,
      index: true,
    },
    recommendationId: {
      type: String,
      default: null,
      index: true,
    },
    insightId: {
      type: String,
      default: null,
      index: true,
    },
    feedbackType: {
      type: String,
      enum: ['HELPFUL', 'UNHELPFUL', 'INACCURATE', 'MISLEADING', 'EXCELLENT'],
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    comment: {
      type: String,
      default: null,
    },
    accuracy: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
    relevance: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
    usefulness: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
    followedRecommendation: {
      type: Boolean,
      default: false,
    },
    result: {
      type: String,
      enum: ['POSITIVE', 'NEGATIVE', 'NEUTRAL'],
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
    collection: 'ai_feedback',
  }
);

aiFeedbackSchema.index({ userId: 1, feedbackType: 1, tenantId: 1, deletedAt: 1 });
aiFeedbackSchema.index({ recommendationId: 1, result: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IAiFeedback>('AiFeedback', aiFeedbackSchema);

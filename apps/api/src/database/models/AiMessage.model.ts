import mongoose, { Document, Schema } from 'mongoose';

export interface IAiMessage extends Document {
  _id: string;
  conversationId: string;
  userId: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  tokens: number;
  cost: number;
  metadata?: {
    context?: Record<string, any>;
    sources?: string[];
    confidence?: number;
  };
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const aiMessageSchema = new Schema<IAiMessage>(
  {
    conversationId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['USER', 'ASSISTANT'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    tokens: {
      type: Number,
      default: 0,
    },
    cost: {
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
    collection: 'ai_messages',
  }
);

aiMessageSchema.index({ conversationId: 1, role: 1, tenantId: 1, deletedAt: 1 });
aiMessageSchema.index({ userId: 1, createdAt: -1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IAiMessage>('AiMessage', aiMessageSchema);

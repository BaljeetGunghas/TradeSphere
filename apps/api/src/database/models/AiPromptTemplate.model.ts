import mongoose, { Document, Schema } from 'mongoose';

export interface IAiPromptTemplate extends Document {
  _id: string;
  name: string;
  slug: string;
  category: 'ANALYSIS' | 'RECOMMENDATION' | 'INSIGHT' | 'STRATEGY' | 'LEARNING' | 'GENERAL';
  template: string;
  variables: {
    name: string;
    type: string;
    required: boolean;
    description?: string;
  }[];
  version: number;
  status: 'ACTIVE' | 'DEPRECATED' | 'DRAFT';
  provider: 'OPENAI' | 'CLAUDE' | 'GEMINI' | 'ALL';
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  createdBy: string;
  usage: number;
  effectiveness: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const aiPromptTemplateSchema = new Schema<IAiPromptTemplate>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['ANALYSIS', 'RECOMMENDATION', 'INSIGHT', 'STRATEGY', 'LEARNING', 'GENERAL'],
      required: true,
      index: true,
    },
    template: {
      type: String,
      required: true,
    },
    variables: [
      {
        name: String,
        type: String,
        required: Boolean,
        description: String,
      },
    ],
    version: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'DEPRECATED', 'DRAFT'],
      default: 'DRAFT',
    },
    provider: {
      type: String,
      enum: ['OPENAI', 'CLAUDE', 'GEMINI', 'ALL'],
      default: 'ALL',
    },
    systemPrompt: {
      type: String,
      default: null,
    },
    temperature: {
      type: Number,
      default: 0.7,
    },
    maxTokens: {
      type: Number,
      default: 1000,
    },
    createdBy: {
      type: String,
      required: true,
    },
    usage: {
      type: Number,
      default: 0,
    },
    effectiveness: {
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
    collection: 'ai_prompt_templates',
  }
);

aiPromptTemplateSchema.index({ category: 1, status: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IAiPromptTemplate>('AiPromptTemplate', aiPromptTemplateSchema);

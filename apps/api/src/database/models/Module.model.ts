import mongoose, { Document, Schema } from 'mongoose';

export interface IModule extends Document {
  _id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  duration: number;
  lessonsCount: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const moduleSchema = new Schema<IModule>(
  {
    courseId: {
      type: String,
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
    order: {
      type: Number,
      required: true,
    },
    duration: {
      type: Number,
      default: 0,
    },
    lessonsCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
      default: 'DRAFT',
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
    collection: 'modules',
  }
);

moduleSchema.index({ courseId: 1, order: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IModule>('Module', moduleSchema);

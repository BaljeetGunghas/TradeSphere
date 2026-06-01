import mongoose, { Document, Schema } from 'mongoose';

export interface ILesson extends Document {
  _id: string;
  courseId: string;
  moduleId: string;
  title: string;
  description?: string;
  type: 'VIDEO' | 'PDF' | 'ARTICLE' | 'PRESENTATION' | 'LIVE_SESSION' | 'ASSIGNMENT';
  content?: {
    videoUrl?: string;
    duration?: number;
    transcript?: string;
    pdfUrl?: string;
    articleContent?: string;
    presentationUrl?: string;
    liveSessionLink?: string;
    assignmentDetails?: string;
  };
  order: number;
  duration: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const lessonSchema = new Schema<ILesson>(
  {
    courseId: {
      type: String,
      required: true,
      index: true,
    },
    moduleId: {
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
    type: {
      type: String,
      enum: ['VIDEO', 'PDF', 'ARTICLE', 'PRESENTATION', 'LIVE_SESSION', 'ASSIGNMENT'],
      required: true,
    },
    content: {
      type: Schema.Types.Mixed,
      default: {},
    },
    order: {
      type: Number,
      required: true,
    },
    duration: {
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
    collection: 'lessons',
  }
);

lessonSchema.index({ courseId: 1, moduleId: 1, order: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<ILesson>('Lesson', lessonSchema);

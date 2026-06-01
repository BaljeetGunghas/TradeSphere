import mongoose, { Document, Schema } from 'mongoose';

export interface ILearningProgress extends Document {
  _id: string;
  courseId: string;
  clientId: string;
  providerId: string;
  enrolledAt: Date;
  lastAccessedAt: Date;
  completedAt?: Date;
  completionPercent: number;
  lessonsCompleted: number;
  totalLessons: number;
  quizzesPassed: number;
  quizzesAttempted: number;
  totalTimeSpent: number;
  status: 'ENROLLED' | 'IN_PROGRESS' | 'COMPLETED' | 'DROPPED';
  lastCompletedLessonId?: string;
  bookmarkedLessons: string[];
  notes?: string;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const learningProgressSchema = new Schema<ILearningProgress>(
  {
    courseId: {
      type: String,
      required: true,
      index: true,
    },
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
    enrolledAt: {
      type: Date,
      required: true,
    },
    lastAccessedAt: {
      type: Date,
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    completionPercent: {
      type: Number,
      default: 0,
    },
    lessonsCompleted: {
      type: Number,
      default: 0,
    },
    totalLessons: {
      type: Number,
      required: true,
    },
    quizzesPassed: {
      type: Number,
      default: 0,
    },
    quizzesAttempted: {
      type: Number,
      default: 0,
    },
    totalTimeSpent: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'DROPPED'],
      default: 'ENROLLED',
      index: true,
    },
    lastCompletedLessonId: {
      type: String,
      default: null,
    },
    bookmarkedLessons: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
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
    collection: 'learning_progress',
  }
);

learningProgressSchema.index({ courseId: 1, clientId: 1, tenantId: 1, deletedAt: 1 });
learningProgressSchema.index({
  providerId: 1,
  status: 1,
  completionPercent: -1,
  tenantId: 1,
  deletedAt: 1,
});

export default mongoose.model<ILearningProgress>('LearningProgress', learningProgressSchema);

import mongoose, { Document, Schema } from 'mongoose';

export interface IQuiz extends Document {
  _id: string;
  courseId: string;
  moduleId?: string;
  lessonId?: string;
  title: string;
  description?: string;
  questionsCount: number;
  passingPercentage: number;
  timeLimit?: number;
  allowedAttempts: number;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  showResults: boolean;
  showCorrectAnswers: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const quizSchema = new Schema<IQuiz>(
  {
    courseId: {
      type: String,
      required: true,
      index: true,
    },
    moduleId: {
      type: String,
      default: null,
      index: true,
    },
    lessonId: {
      type: String,
      default: null,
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
    questionsCount: {
      type: Number,
      required: true,
    },
    passingPercentage: {
      type: Number,
      required: true,
      default: 70,
    },
    timeLimit: {
      type: Number,
      default: null,
    },
    allowedAttempts: {
      type: Number,
      default: 3,
    },
    randomizeQuestions: {
      type: Boolean,
      default: false,
    },
    randomizeOptions: {
      type: Boolean,
      default: false,
    },
    showResults: {
      type: Boolean,
      default: true,
    },
    showCorrectAnswers: {
      type: Boolean,
      default: true,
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
    collection: 'quizzes',
  }
);

quizSchema.index({ courseId: 1, status: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IQuiz>('Quiz', quizSchema);

import mongoose, { Document, Schema } from 'mongoose';

export interface IQuizAttempt extends Document {
  _id: string;
  quizId: string;
  courseId: string;
  clientId: string;
  providerId: string;
  startedAt: Date;
  completedAt?: Date;
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  score: number;
  scorePercent: number;
  passed: boolean;
  timeSpent: number;
  answers: {
    questionId: string;
    selectedAnswer?: string;
    selectedAnswers?: string[];
    descriptiveAnswer?: string;
    isCorrect?: boolean;
    points?: number;
  }[];
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const quizAttemptSchema = new Schema<IQuizAttempt>(
  {
    quizId: {
      type: String,
      required: true,
      index: true,
    },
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
    startedAt: {
      type: Date,
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    answeredQuestions: {
      type: Number,
      default: 0,
    },
    correctAnswers: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      default: 0,
    },
    scorePercent: {
      type: Number,
      default: 0,
    },
    passed: {
      type: Boolean,
      default: false,
    },
    timeSpent: {
      type: Number,
      default: 0,
    },
    answers: [
      {
        questionId: String,
        selectedAnswer: String,
        selectedAnswers: [String],
        descriptiveAnswer: String,
        isCorrect: Boolean,
        points: Number,
      },
    ],
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'COMPLETED', 'ABANDONED'],
      default: 'IN_PROGRESS',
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
    collection: 'quiz_attempts',
  }
);

quizAttemptSchema.index({ quizId: 1, clientId: 1, tenantId: 1, deletedAt: 1 });
quizAttemptSchema.index({ courseId: 1, clientId: 1, passed: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IQuizAttempt>('QuizAttempt', quizAttemptSchema);

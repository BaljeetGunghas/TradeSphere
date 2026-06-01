import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion extends Document {
  _id: string;
  quizId: string;
  questionText: string;
  type: 'MULTIPLE_CHOICE' | 'MULTI_SELECT' | 'TRUE_FALSE' | 'DESCRIPTIVE';
  options?: {
    text: string;
    isCorrect: boolean;
  }[];
  correctAnswer?: string;
  correctAnswers?: string[];
  explanation?: string;
  points: number;
  order: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const questionSchema = new Schema<IQuestion>(
  {
    quizId: {
      type: String,
      required: true,
      index: true,
    },
    questionText: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['MULTIPLE_CHOICE', 'MULTI_SELECT', 'TRUE_FALSE', 'DESCRIPTIVE'],
      required: true,
    },
    options: [
      {
        text: String,
        isCorrect: Boolean,
      },
    ],
    correctAnswer: {
      type: String,
      default: null,
    },
    correctAnswers: {
      type: [String],
      default: [],
    },
    explanation: {
      type: String,
      default: null,
    },
    points: {
      type: Number,
      default: 1,
    },
    order: {
      type: Number,
      required: true,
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
    collection: 'questions',
  }
);

questionSchema.index({ quizId: 1, order: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IQuestion>('Question', questionSchema);

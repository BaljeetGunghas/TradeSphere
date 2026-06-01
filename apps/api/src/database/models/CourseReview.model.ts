import mongoose, { Document, Schema } from 'mongoose';

export interface ICourseReview extends Document {
  _id: string;
  courseId: string;
  clientId: string;
  rating: number;
  title?: string;
  content?: string;
  helpful: number;
  notHelpful: number;
  verified: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const courseReviewSchema = new Schema<ICourseReview>(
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
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      default: null,
    },
    content: {
      type: String,
      default: null,
    },
    helpful: {
      type: Number,
      default: 0,
    },
    notHelpful: {
      type: Number,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      index: true,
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
    collection: 'course_reviews',
  }
);

courseReviewSchema.index({ courseId: 1, status: 1, rating: -1, tenantId: 1, deletedAt: 1 });
courseReviewSchema.index({ clientId: 1, verified: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<ICourseReview>('CourseReview', courseReviewSchema);

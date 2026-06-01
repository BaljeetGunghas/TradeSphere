import mongoose, { Document, Schema } from 'mongoose';

export interface ICertificate extends Document {
  _id: string;
  courseId: string;
  clientId: string;
  providerId: string;
  certificateType: 'COMPLETION' | 'PROVIDER' | 'COMPETITION';
  title: string;
  certificateNumber: string;
  issuedAt: Date;
  expiresAt?: Date;
  template?: string;
  downloadUrl?: string;
  verificationUrl?: string;
  isVerified: boolean;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const certificateSchema = new Schema<ICertificate>(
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
    certificateType: {
      type: String,
      enum: ['COMPLETION', 'PROVIDER', 'COMPETITION'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    certificateNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    issuedAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    template: {
      type: String,
      default: null,
    },
    downloadUrl: {
      type: String,
      default: null,
    },
    verificationUrl: {
      type: String,
      default: null,
    },
    isVerified: {
      type: Boolean,
      default: true,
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
    collection: 'certificates',
  }
);

certificateSchema.index({ clientId: 1, courseId: 1, tenantId: 1, deletedAt: 1 });
certificateSchema.index({ providerId: 1, issuedAt: -1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<ICertificate>('Certificate', certificateSchema);

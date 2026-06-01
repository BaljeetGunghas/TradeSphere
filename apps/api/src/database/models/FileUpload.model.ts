import mongoose, { Schema, Document } from 'mongoose';
import { IAuditLog } from '@repo/types';

export interface IFileUpload extends Document {
  _id: string;
  userId: string;
  fileName: string;
  originalFileName: string;
  mimeType: string;
  size: number;
  category: 'DOCUMENT' | 'IMAGE' | 'CERTIFICATE' | 'LEARNING_ASSET' | 'REPORT' | 'TEMP';
  storageKey: string;
  storagePath: string;
  storageProvider: 'S3' | 'MINIO';
  status: 'PENDING' | 'UPLOADING' | 'UPLOADED' | 'PROCESSING' | 'FAILED' | 'DELETED';
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
    pages?: number;
    encoding?: string;
    checksum?: string;
    uploadIp?: string;
    userAgent?: string;
  };
  relatedEntity?: {
    type: string;
    id: string;
  };
  permissions: {
    isPublic: boolean;
    visibleTo?: string[];
  };
  versions?: Array<{
    versionId: string;
    uploadedAt: Date;
    size: number;
  }>;
  signedUrl?: {
    url: string;
    expiresAt: Date;
  };
  processing?: {
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
    progress?: number;
    error?: string;
    completedAt?: Date;
  };
  auditLog: IAuditLog[];
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const fileUploadSchema = new Schema<IFileUpload>(
  {
    userId: { type: String, required: true, index: true },
    fileName: { type: String, required: true },
    originalFileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    category: {
      type: String,
      enum: ['DOCUMENT', 'IMAGE', 'CERTIFICATE', 'LEARNING_ASSET', 'REPORT', 'TEMP'],
      required: true,
      index: true,
    },
    storageKey: { type: String, required: true, unique: true, index: true },
    storagePath: { type: String, required: true },
    storageProvider: { type: String, enum: ['S3', 'MINIO'], required: true },
    status: {
      type: String,
      enum: ['PENDING', 'UPLOADING', 'UPLOADED', 'PROCESSING', 'FAILED', 'DELETED'],
      default: 'PENDING',
      index: true,
    },
    metadata: {
      width: { type: Number },
      height: { type: Number },
      duration: { type: Number },
      pages: { type: Number },
      encoding: { type: String },
      checksum: { type: String },
      uploadIp: { type: String },
      userAgent: { type: String },
    },
    relatedEntity: {
      type: { type: String },
      id: { type: String },
    },
    permissions: {
      isPublic: { type: Boolean, default: false },
      visibleTo: [{ type: String }],
    },
    versions: [
      {
        versionId: { type: String },
        uploadedAt: { type: Date },
        size: { type: Number },
      },
    ],
    signedUrl: {
      url: { type: String },
      expiresAt: { type: Date },
    },
    processing: {
      status: { type: String, enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED'] },
      progress: { type: Number },
      error: { type: String },
      completedAt: { type: Date },
    },
    auditLog: [
      {
        action: { type: String, required: true },
        performedBy: { type: String, required: true },
        details: { type: Schema.Types.Mixed },
        timestamp: { type: Date, default: () => new Date() },
      },
    ],
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
    strict: true,
  }
);

fileUploadSchema.index({ userId: 1, category: 1 });
fileUploadSchema.index({ userId: 1, status: 1 });
fileUploadSchema.index({ 'relatedEntity.type': 1, 'relatedEntity.id': 1 });
fileUploadSchema.index({ createdAt: -1 });

export default mongoose.model<IFileUpload>('FileUpload', fileUploadSchema, 'file_uploads');

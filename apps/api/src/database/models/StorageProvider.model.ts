import mongoose, { Schema, Document } from 'mongoose';

export interface IStorageProvider extends Document {
  _id: string;
  provider: 'S3' | 'MINIO';
  isActive: boolean;
  config: {
    accessKeyId: string;
    secretAccessKey: string;
    region?: string;
    bucket: string;
    endpoint?: string;
    forcePathStyle?: boolean;
    sslEnabled?: boolean;
  };
  limits: {
    maxFileSize: number;
    maxUploadSize: number;
    allowedMimeTypes: string[];
    allowedExtensions: string[];
  };
  paths: {
    documents: string;
    images: string;
    certificates: string;
    learningAssets: string;
    reports: string;
    temp: string;
  };
  settings: {
    enableVersioning: boolean;
    enableEncryption: boolean;
    enableCompression: boolean;
    publicReadAccess: boolean;
    signedUrlExpiry: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const storageProviderSchema = new Schema<IStorageProvider>(
  {
    provider: {
      type: String,
      enum: ['S3', 'MINIO'],
      required: true,
      unique: true,
      index: true,
    },
    isActive: { type: Boolean, default: false },
    config: {
      accessKeyId: { type: String, required: true, select: false },
      secretAccessKey: { type: String, required: true, select: false },
      region: { type: String },
      bucket: { type: String, required: true },
      endpoint: { type: String },
      forcePathStyle: { type: Boolean, default: false },
      sslEnabled: { type: Boolean, default: true },
    },
    limits: {
      maxFileSize: { type: Number, default: 104857600 },
      maxUploadSize: { type: Number, default: 5368709120 },
      allowedMimeTypes: [{ type: String }],
      allowedExtensions: [{ type: String }],
    },
    paths: {
      documents: { type: String, default: 'documents' },
      images: { type: String, default: 'images' },
      certificates: { type: String, default: 'certificates' },
      learningAssets: { type: String, default: 'learning-assets' },
      reports: { type: String, default: 'reports' },
      temp: { type: String, default: 'temp' },
    },
    settings: {
      enableVersioning: { type: Boolean, default: true },
      enableEncryption: { type: Boolean, default: true },
      enableCompression: { type: Boolean, default: false },
      publicReadAccess: { type: Boolean, default: false },
      signedUrlExpiry: { type: Number, default: 3600 },
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

export default mongoose.model<IStorageProvider>('StorageProvider', storageProviderSchema, 'storage_providers');

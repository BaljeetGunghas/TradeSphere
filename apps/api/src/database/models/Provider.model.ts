import mongoose, { Document, Schema } from 'mongoose';

export interface IProvider extends Document {
  userId: string;
  providerCode: string;
  businessName: string;
  displayName: string;
  experienceYears: number;
  specializations: string[];
  bio?: string;
  profileImage?: string;
  website?: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    facebook?: string;
  };
  certifications?: string[];
  languages?: string[];
  subscriptionPlan: string;
  clientLimit: number;
  activeClientCount: number;
  rating: number;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  isVerified: boolean;
  kycStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESUBMIT';
  commissionType: 'PERCENTAGE' | 'FIXED';
  commissionValue: number;
  settings?: {
    autoTradeAllocation: boolean;
    maxAllocationPercentage: number;
    minimumCapital: number;
    tradingStartTime?: string;
    tradingEndTime?: string;
    holidays?: string[];
    maxLossPercentage?: number;
  };
  metadata?: Record<string, any>;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const socialLinksSchema = new Schema({
  linkedin: String,
  twitter: String,
  instagram: String,
  facebook: String,
}, { _id: false });

const settingsSchema = new Schema({
  autoTradeAllocation: { type: Boolean, default: false },
  maxAllocationPercentage: { type: Number, default: 100 },
  minimumCapital: { type: Number, default: 0 },
  tradingStartTime: String,
  tradingEndTime: String,
  holidays: [String],
  maxLossPercentage: Number,
}, { _id: false });

const providerSchema = new Schema<IProvider>(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    providerCode: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
      index: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    experienceYears: {
      type: Number,
      default: 0,
      index: true,
    },
    specializations: {
      type: [String],
      default: [],
      index: true,
    },
    bio: {
      type: String,
      maxlength: 1000,
    },
    profileImage: String,
    website: String,
    socialLinks: socialLinksSchema,
    certifications: [String],
    languages: [String],
    subscriptionPlan: {
      type: String,
      default: 'BASIC',
      index: true,
    },
    clientLimit: {
      type: Number,
      default: 10,
    },
    activeClientCount: {
      type: Number,
      default: 0,
      index: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      index: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
      default: 'ACTIVE',
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    kycStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'RESUBMIT'],
      default: 'PENDING',
      index: true,
    },
    commissionType: {
      type: String,
      enum: ['PERCENTAGE', 'FIXED'],
      default: 'PERCENTAGE',
    },
    commissionValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    settings: settingsSchema,
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    tenantId: {
      type: String,
      index: true,
      sparse: true,
    },
    deletedAt: {
      type: Date,
      sparse: true,
    },
  },
  { timestamps: true }
);

providerSchema.index({ userId: 1, status: 1 });
providerSchema.index({ status: 1, isVerified: 1 });
providerSchema.index({ verificationStatus: 1, kycStatus: 1 });
providerSchema.index({ rating: -1, status: 1 });
providerSchema.index({ createdAt: -1 });
providerSchema.index({ tenantId: 1, status: 1 });

export const ProviderModel = mongoose.model<IProvider>('Provider', providerSchema);
export default ProviderModel;

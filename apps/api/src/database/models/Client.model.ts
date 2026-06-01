import mongoose, { Document, Schema } from 'mongoose';

export interface IClient extends Document {
  userId: string;
  clientCode: string;
  riskProfile: 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';
  investmentExperience: 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT';
  investmentGoals?: string[];
  tradingExperience: number;
  preferredSegments?: string[];
  preferredInstruments?: string[];
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'CLOSED';
  kycStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESUBMIT';
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  subscriptionId?: string;
  providerId?: string;
  defaultCapital: number;
  availableCapital: number;
  usedCapital: number;
  portfolioValue: number;
  profitLoss: number;
  profitLossPercentage: number;
  lastActivityAt?: Date;
  settings?: {
    autoReinvest: boolean;
    riskLimit: number;
    maxTradeSize: number;
    notificationsEnabled: boolean;
    emailNotifications: boolean;
  };
  preferences?: {
    language: string;
    timezone: string;
    reportFrequency: string;
  };
  metadata?: Record<string, any>;
  tenantId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const settingsSchema = new Schema({
  autoReinvest: { type: Boolean, default: false },
  riskLimit: { type: Number, default: 100 },
  maxTradeSize: { type: Number, default: 100000 },
  notificationsEnabled: { type: Boolean, default: true },
  emailNotifications: { type: Boolean, default: true },
}, { _id: false });

const preferencesSchema = new Schema({
  language: { type: String, default: 'en' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  reportFrequency: { type: String, default: 'DAILY' },
}, { _id: false });

const clientSchema = new Schema<IClient>(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    clientCode: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
      index: true,
    },
    riskProfile: {
      type: String,
      enum: ['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE'],
      default: 'MODERATE',
      index: true,
    },
    investmentExperience: {
      type: String,
      enum: ['BEGINNER', 'INTERMEDIATE', 'EXPERT'],
      default: 'BEGINNER',
    },
    investmentGoals: [String],
    tradingExperience: {
      type: Number,
      default: 0,
    },
    preferredSegments: [String],
    preferredInstruments: [String],
    accountStatus: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED'],
      default: 'ACTIVE',
      index: true,
    },
    kycStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'RESUBMIT'],
      default: 'PENDING',
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    subscriptionId: {
      type: String,
      index: true,
      sparse: true,
    },
    providerId: {
      type: String,
      index: true,
      sparse: true,
    },
    defaultCapital: {
      type: Number,
      default: 0,
    },
    availableCapital: {
      type: Number,
      default: 0,
    },
    usedCapital: {
      type: Number,
      default: 0,
    },
    portfolioValue: {
      type: Number,
      default: 0,
    },
    profitLoss: {
      type: Number,
      default: 0,
    },
    profitLossPercentage: {
      type: Number,
      default: 0,
    },
    lastActivityAt: {
      type: Date,
      index: true,
    },
    settings: settingsSchema,
    preferences: preferencesSchema,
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

clientSchema.index({ userId: 1, accountStatus: 1 });
clientSchema.index({ providerId: 1, accountStatus: 1 });
clientSchema.index({ riskProfile: 1, accountStatus: 1 });
clientSchema.index({ verificationStatus: 1, kycStatus: 1 });
clientSchema.index({ createdAt: -1 });
clientSchema.index({ tenantId: 1, accountStatus: 1 });

export const ClientModel = mongoose.model<IClient>('Client', clientSchema);
export default ClientModel;

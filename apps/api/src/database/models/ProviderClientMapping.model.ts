import mongoose, { Schema, Document } from 'mongoose';
import { IAuditLog } from '@repo/types';

export interface IProviderClientMapping extends Document {
  _id: string;
  providerId: string;
  clientId: string;
  provider: {
    code: string;
    name: string;
  };
  client: {
    code: string;
    riskProfile: string;
    investmentExperience: string;
  };
  assignmentStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'CLOSED';
  assignedAt: Date;
  assignedBy: string;
  commissionType: 'PERCENTAGE' | 'FIXED' | 'HYBRID';
  commissionRate: number;
  commissionFixed?: number;
  maxCommissionCap?: number;
  performanceFee?: number;
  performanceFeeThreshold?: number;
  serviceAgreement?: {
    id: string;
    signedAt: Date;
    termsVersion: string;
  };
  preferences?: {
    communicationPreference: string;
    reportingFrequency: string;
    autoRenew: boolean;
  };
  statistics?: {
    totalTrades: number;
    totalCommission: number;
    clientProfitLoss: number;
    averageTradeSize: number;
    lastTradeAt?: Date;
  };
  auditLog: IAuditLog[];
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const providerClientMappingSchema = new Schema<IProviderClientMapping>(
  {
    providerId: { type: String, required: true, index: true },
    clientId: { type: String, required: true, index: true },
    provider: {
      code: { type: String, required: true },
      name: { type: String, required: true },
    },
    client: {
      code: { type: String, required: true },
      riskProfile: { type: String, enum: ['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE'], required: true },
      investmentExperience: { type: String, enum: ['BEGINNER', 'INTERMEDIATE', 'EXPERT'], required: true },
    },
    assignmentStatus: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED'],
      default: 'ACTIVE',
      index: true,
    },
    assignedAt: { type: Date, default: () => new Date() },
    assignedBy: { type: String, required: true },
    commissionType: { type: String, enum: ['PERCENTAGE', 'FIXED', 'HYBRID'], default: 'PERCENTAGE' },
    commissionRate: { type: Number, default: 0, min: 0, max: 100 },
    commissionFixed: { type: Number, default: 0 },
    maxCommissionCap: { type: Number, default: 0 },
    performanceFee: { type: Number, default: 0 },
    performanceFeeThreshold: { type: Number, default: 0 },
    serviceAgreement: {
      id: { type: String },
      signedAt: { type: Date },
      termsVersion: { type: String },
    },
    preferences: {
      communicationPreference: { type: String, default: 'EMAIL' },
      reportingFrequency: { type: String, default: 'WEEKLY' },
      autoRenew: { type: Boolean, default: true },
    },
    statistics: {
      totalTrades: { type: Number, default: 0 },
      totalCommission: { type: Number, default: 0 },
      clientProfitLoss: { type: Number, default: 0 },
      averageTradeSize: { type: Number, default: 0 },
      lastTradeAt: { type: Date },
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

providerClientMappingSchema.index({ providerId: 1, clientId: 1 }, { unique: true });
providerClientMappingSchema.index({ assignmentStatus: 1, deletedAt: 1 });
providerClientMappingSchema.index({ 'provider.code': 1, 'client.code': 1 });
providerClientMappingSchema.index({ createdAt: -1 });
providerClientMappingSchema.index({ updatedAt: -1 });

export default mongoose.model<IProviderClientMapping>('ProviderClientMapping', providerClientMappingSchema, 'provider_client_mappings');

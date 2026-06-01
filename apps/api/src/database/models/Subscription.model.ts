import mongoose, { Schema, Document } from 'mongoose';
import { IAuditLog } from '@repo/types';

export interface ISubscription extends Document {
  _id: string;
  clientId: string;
  providerId: string;
  subscriptionCode: string;
  plan: 'BASIC' | 'STANDARD' | 'PREMIUM' | 'ENTERPRISE';
  status: 'ACTIVE' | 'INACTIVE' | 'PAUSED' | 'CANCELLED' | 'EXPIRED';
  tier: {
    monthlyFee: number;
    maxTrades: number;
    maxPortfolioValue: number;
    features: string[];
  };
  billing: {
    cycle: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
    amount: number;
    nextBillingDate: Date;
    billingHistory: Array<{
      date: Date;
      amount: number;
      status: string;
      transactionId?: string;
    }>;
  };
  subscription: {
    startDate: Date;
    endDate?: Date;
    autoRenew: boolean;
    renewalDate?: Date;
    cancellationDate?: Date;
    cancellationReason?: string;
  };
  usage: {
    tradesUsed: number;
    portfolioValueUsed: number;
    lastResetAt: Date;
  };
  limits: {
    maxConcurrentTrades: number;
    maxOrderSize: number;
    dailyTradeLimit: number;
    dailyLossLimit: number;
  };
  features: {
    advancedCharts: boolean;
    technicalAnalysis: boolean;
    realTimeAlerts: boolean;
    backtesting: boolean;
    riskAnalysis: boolean;
    portfolioOptimization: boolean;
    advancedReporting: boolean;
    apiAccess: boolean;
  };
  pricing: {
    baseFee: number;
    discount?: number;
    tax?: number;
    total: number;
    currency: string;
  };
  payment: {
    method: 'CARD' | 'BANK_TRANSFER' | 'UPI' | 'WALLET';
    paymentGateway?: string;
    lastPaymentDate?: Date;
    nextPaymentDueDate: Date;
  };
  auditLog: IAuditLog[];
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    clientId: { type: String, required: true, index: true },
    providerId: { type: String, required: true, index: true },
    subscriptionCode: { type: String, required: true, unique: true },
    plan: {
      type: String,
      enum: ['BASIC', 'STANDARD', 'PREMIUM', 'ENTERPRISE'],
      default: 'BASIC',
      index: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'PAUSED', 'CANCELLED', 'EXPIRED'],
      default: 'ACTIVE',
      index: true,
    },
    tier: {
      monthlyFee: { type: Number, default: 0 },
      maxTrades: { type: Number, default: 100 },
      maxPortfolioValue: { type: Number, default: 1000000 },
      features: [{ type: String }],
    },
    billing: {
      cycle: { type: String, enum: ['MONTHLY', 'QUARTERLY', 'ANNUAL'], default: 'MONTHLY' },
      amount: { type: Number, required: true },
      nextBillingDate: { type: Date, required: true },
      billingHistory: [
        {
          date: { type: Date, required: true },
          amount: { type: Number, required: true },
          status: { type: String, required: true },
          transactionId: { type: String },
        },
      ],
    },
    subscription: {
      startDate: { type: Date, default: () => new Date() },
      endDate: { type: Date },
      autoRenew: { type: Boolean, default: true },
      renewalDate: { type: Date },
      cancellationDate: { type: Date },
      cancellationReason: { type: String },
    },
    usage: {
      tradesUsed: { type: Number, default: 0 },
      portfolioValueUsed: { type: Number, default: 0 },
      lastResetAt: { type: Date, default: () => new Date() },
    },
    limits: {
      maxConcurrentTrades: { type: Number, default: 10 },
      maxOrderSize: { type: Number, default: 100000 },
      dailyTradeLimit: { type: Number, default: 50 },
      dailyLossLimit: { type: Number, default: -50000 },
    },
    features: {
      advancedCharts: { type: Boolean, default: false },
      technicalAnalysis: { type: Boolean, default: false },
      realTimeAlerts: { type: Boolean, default: false },
      backtesting: { type: Boolean, default: false },
      riskAnalysis: { type: Boolean, default: false },
      portfolioOptimization: { type: Boolean, default: false },
      advancedReporting: { type: Boolean, default: false },
      apiAccess: { type: Boolean, default: false },
    },
    pricing: {
      baseFee: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      total: { type: Number, required: true },
      currency: { type: String, default: 'INR' },
    },
    payment: {
      method: { type: String, enum: ['CARD', 'BANK_TRANSFER', 'UPI', 'WALLET'], required: true },
      paymentGateway: { type: String },
      lastPaymentDate: { type: Date },
      nextPaymentDueDate: { type: Date, required: true },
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

subscriptionSchema.index({ clientId: 1, providerId: 1 });
subscriptionSchema.index({ status: 1, plan: 1 });
subscriptionSchema.index({ 'subscription.startDate': 1, 'subscription.endDate': 1 });
subscriptionSchema.index({ 'billing.nextBillingDate': 1 });
subscriptionSchema.index({ createdAt: -1 });

export default mongoose.model<ISubscription>('Subscription', subscriptionSchema, 'subscriptions');

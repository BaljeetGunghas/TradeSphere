/**
 * PROVIDER DOMAIN MODELS
 * Provider, Strategy, and Copy Trading related models
 */

import { Schema, Document, Types, model } from 'mongoose';
import { ProviderStatus, VerificationStatus, StrategyCategory, CopyTradingStatus } from '../../../common/types/enum.types';

// ============================================================================
// PROVIDER MODEL
// ============================================================================

export interface IProviderPerformance {
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  averageRiskRewardRatio: number;
  maxDrawdown: number;
  sharpeRatio: number;
  xirr: number;
  totalPnL: number;
}

export interface IBankDetails {
  accountName: string;
  accountNumber: string; // encrypted
  ifscCode: string;
  bankName: string;
}

export interface ISocialLinks {
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  website?: string;
}

export interface IProvider extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;

  // Profile
  providerName: string;
  description?: string;
  profileImage?: string;
  bio?: string;
  experience?: number; // years

  // Specialization
  specialization: string[]; // e.g., ["Intraday", "Swing"]
  strategies: Types.ObjectId[];

  // Performance
  performance: IProviderPerformance;

  // Social metrics
  followers: number;
  rating: number; // 1-5
  ratingCount: number;

  // Subscription
  subscriptionFee: number;
  performanceFee?: number;
  assetsUnderManagement: number;
  totalClients: number;
  maxClients?: number;

  // Status
  status: ProviderStatus;
  verificationStatus: VerificationStatus;
  verifiedAt?: Date;

  // Risk management
  isRiskManaged: boolean;
  maxLossPercentage?: number;

  // Bank details
  bankDetails?: IBankDetails;

  // Social
  socialLinks?: ISocialLinks;

  // Audit
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt?: Date;
}

const ProviderSchema = new Schema<IProvider>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      unique: true,
      index: true,
      ref: 'User',
    },

    // Profile
    providerName: {
      type: String,
      required: true,
      index: true,
      maxlength: 100,
    },
    description: {
      type: String,
      sparse: true,
      maxlength: 1000,
    },
    profileImage: {
      type: String,
      sparse: true,
    },
    bio: {
      type: String,
      sparse: true,
      maxlength: 500,
    },
    experience: {
      type: Number,
      sparse: true,
      min: 0,
      max: 100,
    },

    // Specialization
    specialization: {
      type: [String],
      default: [],
    },
    strategies: {
      type: [Schema.Types.ObjectId],
      default: [],
      ref: 'ProviderStrategy',
    },

    // Performance
    performance: {
      totalTrades: {
        type: Number,
        default: 0,
        min: 0,
      },
      winRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      profitFactor: {
        type: Number,
        default: 0,
        min: 0,
      },
      averageRiskRewardRatio: {
        type: Number,
        default: 0,
        min: 0,
      },
      maxDrawdown: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      sharpeRatio: {
        type: Number,
        default: 0,
      },
      xirr: {
        type: Number,
        default: 0,
      },
      totalPnL: {
        type: Number,
        default: 0,
      },
    },

    // Social metrics
    followers: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Subscription
    subscriptionFee: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    performanceFee: {
      type: Number,
      sparse: true,
      min: 0,
      max: 100,
    },
    assetsUnderManagement: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalClients: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxClients: {
      type: Number,
      sparse: true,
      min: 1,
    },

    // Status
    status: {
      type: String,
      enum: Object.values(ProviderStatus),
      default: ProviderStatus.ACTIVE,
      required: true,
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VerificationStatus),
      default: VerificationStatus.PENDING,
      required: true,
      index: true,
    },
    verifiedAt: {
      type: Date,
      sparse: true,
    },

    // Risk management
    isRiskManaged: {
      type: Boolean,
      default: false,
    },
    maxLossPercentage: {
      type: Number,
      sparse: true,
      min: 0,
      max: 100,
    },

    // Bank details
    bankDetails: {
      accountName: {
        type: String,
        sparse: true,
      },
      accountNumber: {
        type: String,
        sparse: true,
      },
      ifscCode: {
        type: String,
        sparse: true,
      },
      bankName: {
        type: String,
        sparse: true,
      },
    },

    // Social
    socialLinks: {
      twitter: {
        type: String,
        sparse: true,
      },
      linkedin: {
        type: String,
        sparse: true,
      },
      instagram: {
        type: String,
        sparse: true,
      },
      website: {
        type: String,
        sparse: true,
      },
    },

    // Audit
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'User',
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      sparse: true,
    },
  },
  {
    timestamps: false,
    collection: 'providers',
  }
);

ProviderSchema.index({ status: 1, verificationStatus: 1 });
ProviderSchema.index({ rating: -1 });
ProviderSchema.index({ followers: -1 });
ProviderSchema.index({ 'performance.sharpeRatio': -1 });

export const Provider = model<IProvider>('Provider', ProviderSchema);

// ============================================================================
// PROVIDER STRATEGY MODEL
// ============================================================================

export interface IRiskParameters {
  maxTradesPerDay: number;
  maxLossPerDay: number;
  maxPositionSize: number;
  stopLossPercentage: number;
  takeProfitPercentage: number;
}

export interface ITradingHours {
  startTime: string; // HH:MM format
  endTime: string;
}

export interface IStrategyPerformance {
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  maxDrawdown: number;
}

export interface IProviderStrategy extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  providerId: Types.ObjectId;

  // Strategy details
  strategyName: string;
  description?: string;
  category: StrategyCategory;

  // Instruments
  instruments: string[]; // e.g., ["INFY", "TCS"]

  // Trading hours
  tradingHours: ITradingHours;

  // Risk parameters
  riskParameters: IRiskParameters;

  // Performance
  performance: IStrategyPerformance;

  // Status
  isActive: boolean;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const ProviderStrategySchema = new Schema<IProviderStrategy>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    providerId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Provider',
    },

    // Strategy details
    strategyName: {
      type: String,
      required: true,
      maxlength: 100,
    },
    description: {
      type: String,
      sparse: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      enum: Object.values(StrategyCategory),
      required: true,
      index: true,
    },

    // Instruments
    instruments: {
      type: [String],
      default: [],
    },

    // Trading hours
    tradingHours: {
      startTime: {
        type: String,
        required: true,
      },
      endTime: {
        type: String,
        required: true,
      },
    },

    // Risk parameters
    riskParameters: {
      maxTradesPerDay: {
        type: Number,
        required: true,
        min: 1,
      },
      maxLossPerDay: {
        type: Number,
        required: true,
        min: 0,
      },
      maxPositionSize: {
        type: Number,
        required: true,
        min: 0,
      },
      stopLossPercentage: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
      takeProfitPercentage: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
    },

    // Performance
    performance: {
      totalTrades: {
        type: Number,
        default: 0,
        min: 0,
      },
      winRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
      profitFactor: {
        type: Number,
        default: 0,
        min: 0,
      },
      maxDrawdown: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'providerStrategies',
  }
);

ProviderStrategySchema.index({ providerId: 1 });
ProviderStrategySchema.index({ category: 1 });

export const ProviderStrategy = model<IProviderStrategy>('ProviderStrategy', ProviderStrategySchema);

// ============================================================================
// COPY TRADING SUBSCRIPTION MODEL
// ============================================================================

export interface ICopyTradingSubscription extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  providerId: Types.ObjectId;
  clientId: Types.ObjectId;

  // Allocation
  allocationPercentage: number; // % of provider trades

  // Status
  status: CopyTradingStatus;

  // Tracking
  startedAt: Date;
  pausedAt?: Date;
  stoppedAt?: Date;
  totalTradesCopied: number;
  successfulTrades: number;
  failedTrades: number;
  clientPnL: number;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const CopyTradingSubscriptionSchema = new Schema<ICopyTradingSubscription>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    providerId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Provider',
    },
    clientId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'User',
    },

    // Allocation
    allocationPercentage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },

    // Status
    status: {
      type: String,
      enum: Object.values(CopyTradingStatus),
      default: CopyTradingStatus.ACTIVE,
      required: true,
      index: true,
    },

    // Tracking
    startedAt: {
      type: Date,
      default: () => new Date(),
    },
    pausedAt: {
      type: Date,
      sparse: true,
    },
    stoppedAt: {
      type: Date,
      sparse: true,
    },
    totalTradesCopied: {
      type: Number,
      default: 0,
      min: 0,
    },
    successfulTrades: {
      type: Number,
      default: 0,
      min: 0,
    },
    failedTrades: {
      type: Number,
      default: 0,
      min: 0,
    },
    clientPnL: {
      type: Number,
      default: 0,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'providerClientsMapping',
  }
);

CopyTradingSubscriptionSchema.index({ providerId: 1, clientId: 1 }, { unique: true });
CopyTradingSubscriptionSchema.index({ providerId: 1, status: 1 });
CopyTradingSubscriptionSchema.index({ clientId: 1 });

export const CopyTradingSubscription = model<ICopyTradingSubscription>(
  'CopyTradingSubscription',
  CopyTradingSubscriptionSchema
);

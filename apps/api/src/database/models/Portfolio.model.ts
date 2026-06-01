import mongoose, { Document, Schema } from 'mongoose';

export interface IPortfolio extends Document {
  _id: string;
  userId: string;
  clientId: string;
  providerId?: string;
  totalCapital: number;
  availableCapital: number;
  usedCapital: number;
  investedCapital: number;
  marketValue: number;
  unrealizedPnL: number;
  realizedPnL: number;
  dayPnL: number;
  totalPnL: number;
  totalPnLPercent: number;
  portfolioReturn: number;
  xirr: number;
  cagr: number;
  riskScore: number;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  holdings: Array<{ instrumentId: string; quantity: number }>;
  lastRebalanceDate?: Date;
  performanceMetrics?: {
    sharpeRatio: number;
    sortinoRatio: number;
    beta: number;
    alpha: number;
    maxDrawdown: number;
    volatility: number;
  };
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const portfolioSchema = new Schema<IPortfolio>(
  {
    userId: {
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
      default: null,
      index: true,
    },
    totalCapital: {
      type: Number,
      required: true,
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
    investedCapital: {
      type: Number,
      default: 0,
    },
    marketValue: {
      type: Number,
      default: 0,
    },
    unrealizedPnL: {
      type: Number,
      default: 0,
    },
    realizedPnL: {
      type: Number,
      default: 0,
    },
    dayPnL: {
      type: Number,
      default: 0,
    },
    totalPnL: {
      type: Number,
      default: 0,
    },
    totalPnLPercent: {
      type: Number,
      default: 0,
    },
    portfolioReturn: {
      type: Number,
      default: 0,
    },
    xirr: {
      type: Number,
      default: 0,
    },
    cagr: {
      type: Number,
      default: 0,
    },
    riskScore: {
      type: Number,
      default: 0,
      index: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
      default: 'ACTIVE',
      index: true,
    },
    holdings: [
      {
        instrumentId: String,
        quantity: Number,
      },
    ],
    lastRebalanceDate: {
      type: Date,
      default: null,
    },
    performanceMetrics: {
      sharpeRatio: Number,
      sortinoRatio: Number,
      beta: Number,
      alpha: Number,
      maxDrawdown: Number,
      volatility: Number,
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
    collection: 'portfolios',
  }
);

portfolioSchema.index({ clientId: 1, deletedAt: 1 });
portfolioSchema.index({ userId: 1, tenantId: 1, deletedAt: 1 });
portfolioSchema.index({ providerId: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IPortfolio>('Portfolio', portfolioSchema);

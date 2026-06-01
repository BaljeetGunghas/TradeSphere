import mongoose, { Document, Schema } from 'mongoose';

export interface IHolding extends Document {
  _id: string;
  portfolioId: string;
  clientId: string;
  instrumentId: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  quantity: number;
  averagePrice: number;
  marketPrice: number;
  marketValue: number;
  investedValue: number;
  unrealizedPnL: number;
  realizedPnL: number;
  dayPnL: number;
  dayPnLPercent: number;
  weightage: number;
  sector?: string;
  industry?: string;
  positionType: 'LONG' | 'SHORT';
  lastUpdatedAt: Date;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const holdingSchema = new Schema<IHolding>(
  {
    portfolioId: {
      type: String,
      required: true,
      index: true,
    },
    clientId: {
      type: String,
      required: true,
      index: true,
    },
    instrumentId: {
      type: String,
      required: true,
      index: true,
    },
    symbol: {
      type: String,
      required: true,
      index: true,
    },
    exchange: {
      type: String,
      enum: ['NSE', 'BSE', 'MCX', 'NFO'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    averagePrice: {
      type: Number,
      required: true,
    },
    marketPrice: {
      type: Number,
      default: 0,
    },
    marketValue: {
      type: Number,
      default: 0,
    },
    investedValue: {
      type: Number,
      required: true,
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
    dayPnLPercent: {
      type: Number,
      default: 0,
    },
    weightage: {
      type: Number,
      default: 0,
    },
    sector: {
      type: String,
      default: null,
    },
    industry: {
      type: String,
      default: null,
    },
    positionType: {
      type: String,
      enum: ['LONG', 'SHORT'],
      default: 'LONG',
    },
    lastUpdatedAt: {
      type: Date,
      default: () => new Date(),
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
    collection: 'holdings',
  }
);

holdingSchema.index({ portfolioId: 1, deletedAt: 1 });
holdingSchema.index({ clientId: 1, symbol: 1, exchange: 1, deletedAt: 1 });
holdingSchema.index({ symbol: 1, exchange: 1, deletedAt: 1 });

export default mongoose.model<IHolding>('Holding', holdingSchema);

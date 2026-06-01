import mongoose, { Document, Schema } from 'mongoose';

export interface IPnLTimeline extends Document {
  _id: string;
  clientId?: string;
  portfolioId?: string;
  providerId?: string;
  date: Date;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  realizedPnL: number;
  unrealizedPnL: number;
  dayPnL: number;
  totalPnL: number;
  totalPnLPercent: number;
  portfolioValue: number;
  capitalInvested: number;
  trades: number;
  realizedTrades: number;
  attribution?: {
    bySymbol: Array<{ symbol: string; pnl: number }>;
    bySector: Array<{ sector: string; pnl: number }>;
    byExchange: Array<{ exchange: string; pnl: number }>;
  };
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const pnlTimelineSchema = new Schema<IPnLTimeline>(
  {
    clientId: {
      type: String,
      default: null,
      index: true,
    },
    portfolioId: {
      type: String,
      default: null,
      index: true,
    },
    providerId: {
      type: String,
      default: null,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    period: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'],
      required: true,
    },
    realizedPnL: {
      type: Number,
      default: 0,
    },
    unrealizedPnL: {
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
    portfolioValue: {
      type: Number,
      default: 0,
    },
    capitalInvested: {
      type: Number,
      default: 0,
    },
    trades: {
      type: Number,
      default: 0,
    },
    realizedTrades: {
      type: Number,
      default: 0,
    },
    attribution: {
      bySymbol: [
        {
          symbol: String,
          pnl: Number,
        },
      ],
      bySector: [
        {
          sector: String,
          pnl: Number,
        },
      ],
      byExchange: [
        {
          exchange: String,
          pnl: Number,
        },
      ],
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
    collection: 'pnl_timelines',
  }
);

pnlTimelineSchema.index({ clientId: 1, date: -1, deletedAt: 1 });
pnlTimelineSchema.index({ portfolioId: 1, date: -1, deletedAt: 1 });
pnlTimelineSchema.index({ providerId: 1, date: -1, deletedAt: 1 });

export default mongoose.model<IPnLTimeline>('PnLTimeline', pnlTimelineSchema);

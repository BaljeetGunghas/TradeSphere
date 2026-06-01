import mongoose, { Document, Schema } from 'mongoose';

export interface ITrade extends Document {
  _id: string;
  orderId: string;
  clientId: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  side: 'BUY' | 'SELL';
  quantity: number;
  executionPrice: number;
  totalValue: number;
  commission: number;
  executedAt: Date;
  brokerTradeId?: string;
  brokerTimestamp?: number;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const tradeSchema = new Schema<ITrade>(
  {
    orderId: {
      type: String,
      required: true,
      index: true,
    },
    clientId: {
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
      index: true,
    },
    side: {
      type: String,
      enum: ['BUY', 'SELL'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    executionPrice: {
      type: Number,
      required: true,
    },
    totalValue: {
      type: Number,
      required: true,
    },
    commission: {
      type: Number,
      default: 0,
    },
    executedAt: {
      type: Date,
      required: true,
      index: true,
    },
    brokerTradeId: {
      type: String,
      default: null,
      index: true,
    },
    brokerTimestamp: {
      type: Number,
      default: null,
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
    collection: 'trades',
  }
);

tradeSchema.index({ clientId: 1, executedAt: -1, deletedAt: 1 });
tradeSchema.index({ symbol: 1, exchange: 1, deletedAt: 1 });
tradeSchema.index({ orderId: 1, deletedAt: 1 });

export default mongoose.model<ITrade>('Trade', tradeSchema);

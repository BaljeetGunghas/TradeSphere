import mongoose, { Schema, Document } from 'mongoose';

export interface IMarketIndex extends Document {
  _id: string;
  symbol: string;
  name: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  instrumentToken: string;
  description?: string;
  constituents: number;
  sector?: string;
  open: number;
  high: number;
  low: number;
  close: number;
  ltp: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: Date;
  lastUpdateTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const marketIndexSchema = new Schema<IMarketIndex>(
  {
    symbol: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    exchange: { type: String, enum: ['NSE', 'BSE', 'MCX', 'NFO'], required: true, index: true },
    instrumentToken: { type: String, required: true, unique: true },
    description: { type: String },
    constituents: { type: Number },
    sector: { type: String },
    open: { type: Number, required: true },
    high: { type: Number, required: true },
    low: { type: Number, required: true },
    close: { type: Number, required: true },
    ltp: { type: Number, required: true },
    change: { type: Number, required: true },
    changePercent: { type: Number, required: true },
    volume: { type: Number, required: true },
    timestamp: { type: Date, required: true, index: true },
    lastUpdateTime: { type: Date },
  },
  {
    timestamps: true,
    strict: true,
  }
);

export default mongoose.model<IMarketIndex>('MarketIndex', marketIndexSchema, 'market_indices');

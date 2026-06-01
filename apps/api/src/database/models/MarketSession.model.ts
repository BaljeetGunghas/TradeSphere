import mongoose, { Schema, Document } from 'mongoose';

export interface IMarketSession extends Document {
  _id: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  date: Date;
  status: 'OPEN' | 'CLOSED' | 'HOLIDAY' | 'HALTED';
  openTime: Date;
  closeTime: Date;
  duration: number;
  totalTrades?: number;
  totalVolume?: number;
  totalValue?: number;
  indices?: Array<{
    symbol: string;
    open: number;
    close: number;
    high: number;
    low: number;
    change: number;
    changePercent: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const marketSessionSchema = new Schema<IMarketSession>(
  {
    exchange: { type: String, enum: ['NSE', 'BSE', 'MCX', 'NFO'], required: true, index: true },
    date: { type: Date, required: true, index: true },
    status: { type: String, enum: ['OPEN', 'CLOSED', 'HOLIDAY', 'HALTED'], required: true },
    openTime: { type: Date },
    closeTime: { type: Date },
    duration: { type: Number },
    totalTrades: { type: Number },
    totalVolume: { type: Number },
    totalValue: { type: Number },
    indices: [
      {
        symbol: { type: String },
        open: { type: Number },
        close: { type: Number },
        high: { type: Number },
        low: { type: Number },
        change: { type: Number },
        changePercent: { type: Number },
      },
    ],
  },
  {
    timestamps: true,
    strict: true,
  }
);

marketSessionSchema.index({ exchange: 1, date: -1 });

export default mongoose.model<IMarketSession>('MarketSession', marketSessionSchema, 'market_sessions');

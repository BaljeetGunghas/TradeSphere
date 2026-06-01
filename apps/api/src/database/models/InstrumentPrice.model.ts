import mongoose, { Schema, Document } from 'mongoose';

export interface IInstrumentPrice extends Document {
  _id: string;
  instrumentToken: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  open: number;
  high: number;
  low: number;
  close: number;
  ltp: number;
  volume: number;
  oi?: number;
  change: number;
  changePercent: number;
  bid?: number;
  bidSize?: number;
  ask?: number;
  askSize?: number;
  timestamp: Date;
  period: '1MIN' | '5MIN' | '15MIN' | '30MIN' | '1HOUR' | '1DAY';
}

const instrumentPriceSchema = new Schema<IInstrumentPrice>(
  {
    instrumentToken: { type: String, required: true, index: true },
    symbol: { type: String, required: true, index: true },
    exchange: { type: String, enum: ['NSE', 'BSE', 'MCX', 'NFO'], required: true, index: true },
    open: { type: Number, required: true },
    high: { type: Number, required: true },
    low: { type: Number, required: true },
    close: { type: Number, required: true },
    ltp: { type: Number, required: true },
    volume: { type: Number, required: true },
    oi: { type: Number },
    change: { type: Number, required: true },
    changePercent: { type: Number, required: true },
    bid: { type: Number },
    bidSize: { type: Number },
    ask: { type: Number },
    askSize: { type: Number },
    timestamp: { type: Date, required: true, index: true },
    period: { type: String, enum: ['1MIN', '5MIN', '15MIN', '30MIN', '1HOUR', '1DAY'], required: true },
  },
  {
    timestamps: false,
    strict: true,
  }
);

instrumentPriceSchema.index({ instrumentToken: 1, timestamp: -1 });
instrumentPriceSchema.index({ symbol: 1, exchange: 1, timestamp: -1 });
instrumentPriceSchema.index({ timestamp: -1 });
instrumentPriceSchema.index({ instrumentToken: 1, period: 1, timestamp: -1 });

export default mongoose.model<IInstrumentPrice>('InstrumentPrice', instrumentPriceSchema, 'instrument_prices');

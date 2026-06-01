import mongoose, { Schema, Document } from 'mongoose';

export interface IInstrument extends Document {
  _id: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  instrumentToken: string;
  isin: string;
  type: 'EQUITY' | 'ETF' | 'INDEX' | 'FUTURE' | 'OPTION' | 'CURRENCY' | 'COMMODITY';
  name: string;
  description?: string;
  lotSize: number;
  tickSize: number;
  sector?: string;
  industry?: string;
  expiryDate?: Date;
  strikePrice?: number;
  optionType?: 'CE' | 'PE';
  underlyingSymbol?: string;
  tradingStatus: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  marketCap?: number;
  lastPrice?: number;
  isActive: boolean;
  metadata?: {
    margin?: number;
    multiplier?: number;
    priceBand?: {
      upper: number;
      lower: number;
    };
  };
  syncedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const instrumentSchema = new Schema<IInstrument>(
  {
    symbol: { type: String, required: true, index: true },
    exchange: { type: String, enum: ['NSE', 'BSE', 'MCX', 'NFO'], required: true, index: true },
    instrumentToken: { type: String, required: true, unique: true, index: true },
    isin: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['EQUITY', 'ETF', 'INDEX', 'FUTURE', 'OPTION', 'CURRENCY', 'COMMODITY'],
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    lotSize: { type: Number, required: true },
    tickSize: { type: Number, required: true },
    sector: { type: String, index: true },
    industry: { type: String, index: true },
    expiryDate: { type: Date },
    strikePrice: { type: Number },
    optionType: { type: String, enum: ['CE', 'PE'] },
    underlyingSymbol: { type: String, index: true },
    tradingStatus: { type: String, enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'], default: 'ACTIVE' },
    marketCap: { type: Number },
    lastPrice: { type: Number },
    isActive: { type: Boolean, default: true, index: true },
    metadata: {
      margin: { type: Number },
      multiplier: { type: Number },
      priceBand: {
        upper: { type: Number },
        lower: { type: Number },
      },
    },
    syncedAt: { type: Date },
  },
  {
    timestamps: true,
    strict: true,
  }
);

instrumentSchema.index({ symbol: 1, exchange: 1 }, { unique: true });
instrumentSchema.index({ exchange: 1, type: 1 });
instrumentSchema.index({ sector: 1, industry: 1 });

export default mongoose.model<IInstrument>('Instrument', instrumentSchema, 'instruments');

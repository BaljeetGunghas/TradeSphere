import mongoose, { Schema, Document } from 'mongoose';

export interface IMarketHoliday extends Document {
  _id: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  date: Date;
  name: string;
  description?: string;
  type: 'NATIONAL' | 'TRADING_HOLIDAY' | 'WEEKLY_OFF' | 'SPECIAL_CLOSURE';
  isHalfDay: boolean;
  closeTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const marketHolidaySchema = new Schema<IMarketHoliday>(
  {
    exchange: { type: String, enum: ['NSE', 'BSE', 'MCX', 'NFO'], required: true, index: true },
    date: { type: Date, required: true, index: true },
    name: { type: String, required: true },
    description: { type: String },
    type: { type: String, enum: ['NATIONAL', 'TRADING_HOLIDAY', 'WEEKLY_OFF', 'SPECIAL_CLOSURE'], required: true },
    isHalfDay: { type: Boolean, default: false },
    closeTime: { type: Date },
  },
  {
    timestamps: true,
    strict: true,
  }
);

marketHolidaySchema.index({ exchange: 1, date: 1 }, { unique: true });
marketHolidaySchema.index({ date: 1 });

export default mongoose.model<IMarketHoliday>('MarketHoliday', marketHolidaySchema, 'market_holidays');

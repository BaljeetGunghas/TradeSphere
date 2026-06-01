import mongoose, { Schema, Document } from 'mongoose';

export interface IExchange extends Document {
  _id: string;
  code: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  name: string;
  displayName: string;
  timezone: string;
  microsecondsPerSecond: number;
  marketStartTime: string;
  marketEndTime: string;
  marketCloseTime: string;
  isOpen: boolean;
  segments: Array<{
    name: string;
    status: 'OPEN' | 'CLOSED' | 'HALTED';
    lastUpdateTime?: Date;
  }>;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const exchangeSchema = new Schema<IExchange>(
  {
    code: {
      type: String,
      enum: ['NSE', 'BSE', 'MCX', 'NFO'],
      required: true,
      unique: true,
      index: true,
    },
    name: { type: String, required: true },
    displayName: { type: String, required: true },
    timezone: { type: String, required: true },
    microsecondsPerSecond: { type: Number, default: 1000000 },
    marketStartTime: { type: String, required: true },
    marketEndTime: { type: String, required: true },
    marketCloseTime: { type: String, required: true },
    isOpen: { type: Boolean, default: false },
    segments: [
      {
        name: { type: String, required: true },
        status: { type: String, enum: ['OPEN', 'CLOSED', 'HALTED'], default: 'CLOSED' },
        lastUpdateTime: { type: Date },
      },
    ],
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
    strict: true,
  }
);

export default mongoose.model<IExchange>('Exchange', exchangeSchema, 'exchanges');

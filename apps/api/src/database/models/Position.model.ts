import mongoose, { Document, Schema } from 'mongoose';

export interface IPosition extends Document {
  _id: string;
  clientId: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  positionType: 'INTRADAY' | 'DELIVERY';
  quantity: number;
  averageBuyPrice: number;
  averageSellPrice: number;
  buyQuantity: number;
  sellQuantity: number;
  buyValue: number;
  sellValue: number;
  netQuantity: number;
  marketValue: number;
  pnl: number;
  pnlPercent: number;
  lastPrice: number;
  lastUpdateTime: Date;
  isOpen: boolean;
  brokerPositionId?: string;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const positionSchema = new Schema<IPosition>(
  {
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
    },
    positionType: {
      type: String,
      enum: ['INTRADAY', 'DELIVERY'],
      required: true,
      index: true,
    },
    quantity: {
      type: Number,
      default: 0,
    },
    averageBuyPrice: {
      type: Number,
      default: 0,
    },
    averageSellPrice: {
      type: Number,
      default: 0,
    },
    buyQuantity: {
      type: Number,
      default: 0,
    },
    sellQuantity: {
      type: Number,
      default: 0,
    },
    buyValue: {
      type: Number,
      default: 0,
    },
    sellValue: {
      type: Number,
      default: 0,
    },
    netQuantity: {
      type: Number,
      default: 0,
    },
    marketValue: {
      type: Number,
      default: 0,
    },
    pnl: {
      type: Number,
      default: 0,
    },
    pnlPercent: {
      type: Number,
      default: 0,
    },
    lastPrice: {
      type: Number,
      default: 0,
    },
    lastUpdateTime: {
      type: Date,
      default: () => new Date(),
    },
    isOpen: {
      type: Boolean,
      default: true,
      index: true,
    },
    brokerPositionId: {
      type: String,
      default: null,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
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
    collection: 'positions',
  }
);

positionSchema.index({ clientId: 1, symbol: 1, exchange: 1, positionType: 1, deletedAt: 1 });
positionSchema.index({ clientId: 1, isOpen: 1, deletedAt: 1 });
positionSchema.index({ symbol: 1, exchange: 1, deletedAt: 1 });

export default mongoose.model<IPosition>('Position', positionSchema);

import mongoose, { Document, Schema } from 'mongoose';

export interface IOrder extends Document {
  _id: string;
  clientId: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  orderType: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  stopPrice?: number;
  parentOrderId?: string;
  childOrderIds?: string[];
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXECUTED' | 'PARTIALLY_FILLED' | 'CANCELLED' | 'EXPIRED';
  filledQuantity: number;
  averageExecutionPrice: number;
  totalValue: number;
  commission: number;
  createdAt: Date;
  updatedAt: Date;
  expiryDate?: Date;
  orderTag?: string;
  comments?: string;
  brokerReference?: string;
  tenantId: string;
  deletedAt?: Date;
}

const orderSchema = new Schema<IOrder>(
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
      index: true,
    },
    orderType: {
      type: String,
      enum: ['MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT'],
      required: true,
      index: true,
    },
    side: {
      type: String,
      enum: ['BUY', 'SELL'],
      required: true,
      index: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    stopPrice: {
      type: Number,
      default: null,
    },
    parentOrderId: {
      type: String,
      default: null,
      index: true,
    },
    childOrderIds: [String],
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'EXECUTED', 'PARTIALLY_FILLED', 'CANCELLED', 'EXPIRED'],
      default: 'PENDING',
      index: true,
    },
    filledQuantity: {
      type: Number,
      default: 0,
    },
    averageExecutionPrice: {
      type: Number,
      default: 0,
    },
    totalValue: {
      type: Number,
      default: 0,
    },
    commission: {
      type: Number,
      default: 0,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    orderTag: {
      type: String,
      default: null,
    },
    comments: {
      type: String,
      default: null,
    },
    brokerReference: {
      type: String,
      default: null,
      index: true,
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
    collection: 'orders',
  }
);

orderSchema.index({ clientId: 1, status: 1, deletedAt: 1 });
orderSchema.index({ symbol: 1, exchange: 1, deletedAt: 1 });
orderSchema.index({ clientId: 1, createdAt: -1, deletedAt: 1 });
orderSchema.index({ status: 1, expiryDate: 1 });

export default mongoose.model<IOrder>('Order', orderSchema);

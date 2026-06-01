import mongoose, { Document, Schema } from 'mongoose';

export interface IExecution extends Document {
  _id: string;
  orderId: string;
  tradeId: string;
  clientId: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  side: 'BUY' | 'SELL';
  quantity: number;
  executionPrice: number;
  executedAt: Date;
  executionMode: 'MANUAL' | 'AUTOMATED' | 'ALGO';
  executionStatus: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'PARTIAL';
  brokerExecution?: {
    brokerExecId: string;
    brokerTimestamp: number;
    brokerStatus: string;
  };
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const executionSchema = new Schema<IExecution>(
  {
    orderId: {
      type: String,
      required: true,
      index: true,
    },
    tradeId: {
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
    executedAt: {
      type: Date,
      required: true,
      index: true,
    },
    executionMode: {
      type: String,
      enum: ['MANUAL', 'AUTOMATED', 'ALGO'],
      default: 'MANUAL',
    },
    executionStatus: {
      type: String,
      enum: ['PENDING', 'SUCCESSFUL', 'FAILED', 'PARTIAL'],
      default: 'PENDING',
      index: true,
    },
    brokerExecution: {
      brokerExecId: String,
      brokerTimestamp: Number,
      brokerStatus: String,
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
    collection: 'executions',
  }
);

executionSchema.index({ clientId: 1, executedAt: -1, deletedAt: 1 });
executionSchema.index({ orderId: 1, tradeId: 1, deletedAt: 1 });

export default mongoose.model<IExecution>('Execution', executionSchema);

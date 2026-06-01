/**
 * ORDER MODEL
 * Core trading model for order management
 * Tracks all order states and executions
 */

import { Schema, Document, Types, model } from 'mongoose';
import {
  OrderSide,
  OrderType,
  OrderStatus,
  OrderValidity,
} from '../../../../common/types/enum.types';

// ============================================================================
// TYPESCRIPT INTERFACE
// ============================================================================

export interface IOrderCharges {
  brokerageFee: number;
  stt: number; // Securities Transaction Tax
  gst: number;
  stampDuty: number;
  total: number;
}

export interface IOrder extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  providerId?: Types.ObjectId; // If copy trading

  // Instrument & Market
  instrumentId: Types.ObjectId;
  symbol: string;

  // Order details
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  price: number;
  stopPrice?: number; // For stop loss orders
  triggerPrice?: number; // For GTT orders

  // Order state
  status: OrderStatus;
  executedQuantity: number;
  pendingQuantity: number;
  averageExecutionPrice?: number;
  totalExecutionValue?: number;

  // Charges & taxes
  charges: IOrderCharges;

  // Order validity
  validity: OrderValidity;
  validityDate?: Date; // For GTC orders

  // Additional info
  remarks?: string;
  rejectReason?: string;
  parentOrderId?: Types.ObjectId; // For GTT
  linkedOrders: Types.ObjectId[];

  // External references
  externalOrderId?: string; // Broker order ID
  externalTradeId?: string; // Broker trade ID

  // Timestamps
  placedAt: Date;
  executedAt?: Date;
  cancelledAt?: Date;

  // Audit
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;

  // Methods
  isOpen(): boolean;
  isClosed(): boolean;
  isPending(): boolean;
  getExecutionPercentage(): number;
}

// ============================================================================
// MONGOOSE SCHEMA
// ============================================================================

const OrderSchema = new Schema<IOrder>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'User',
    },
    providerId: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'Provider',
    },

    // Instrument & Market
    instrumentId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Instrument',
    },
    symbol: {
      type: String,
      required: true,
      index: true,
      uppercase: true,
    },

    // Order details
    side: {
      type: String,
      enum: Object.values(OrderSide),
      required: true,
      index: true,
    },
    orderType: {
      type: String,
      enum: Object.values(OrderType),
      required: true,
      index: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 100000,
    },
    price: {
      type: Number,
      required: true,
      min: 0.01,
      max: 999999.99,
    },
    stopPrice: {
      type: Number,
      sparse: true,
      min: 0.01,
      max: 999999.99,
    },
    triggerPrice: {
      type: Number,
      sparse: true,
      min: 0.01,
      max: 999999.99,
    },

    // Order state
    status: {
      type: String,
      enum: Object.values(OrderStatus),
      default: OrderStatus.PENDING,
      required: true,
      index: true,
    },
    executedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    pendingQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageExecutionPrice: {
      type: Number,
      sparse: true,
      min: 0,
    },
    totalExecutionValue: {
      type: Number,
      sparse: true,
      min: 0,
    },

    // Charges & taxes
    charges: {
      brokerageFee: {
        type: Number,
        default: 0,
        min: 0,
      },
      stt: {
        type: Number,
        default: 0,
        min: 0,
      },
      gst: {
        type: Number,
        default: 0,
        min: 0,
      },
      stampDuty: {
        type: Number,
        default: 0,
        min: 0,
      },
      total: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    // Order validity
    validity: {
      type: String,
      enum: Object.values(OrderValidity),
      default: OrderValidity.DAY,
      required: true,
    },
    validityDate: {
      type: Date,
      sparse: true,
    },

    // Additional info
    remarks: {
      type: String,
      sparse: true,
      maxlength: 500,
    },
    rejectReason: {
      type: String,
      sparse: true,
      maxlength: 500,
    },
    parentOrderId: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'Order',
    },
    linkedOrders: {
      type: [Schema.Types.ObjectId],
      default: [],
      ref: 'Order',
    },

    // External references
    externalOrderId: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
    },
    externalTradeId: {
      type: String,
      sparse: true,
      index: true,
    },

    // Timestamps
    placedAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    executedAt: {
      type: Date,
      sparse: true,
      index: true,
    },
    cancelledAt: {
      type: Date,
      sparse: true,
    },

    // Audit
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'User',
    },
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: false,
    collection: 'orders',
  }
);

// ============================================================================
// COMPOUND INDEXES
// ============================================================================

// Primary query: user orders
OrderSchema.index({ tenant_id: 1, userId: 1, status: 1 });

// Order history
OrderSchema.index({ userId: 1, createdAt: -1 });

// Instrument orders
OrderSchema.index({ instrumentId: 1, status: 1 });

// Symbol tracking
OrderSchema.index({ userId: 1, symbol: 1, createdAt: -1 });

// Active orders
OrderSchema.index({ status: 1, createdAt: -1 });

// Provider copy trading
OrderSchema.index({ providerId: 1, createdAt: -1 });

// External order ID lookup
OrderSchema.index({ externalOrderId: 1, tenant_id: 1 });

// Archival queries
OrderSchema.index({ createdAt: 1 });

// ============================================================================
// INSTANCE METHODS
// ============================================================================

OrderSchema.methods.isOpen = function (): boolean {
  return [OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.PARTIALLY_FILLED].includes(
    this.status
  );
};

OrderSchema.methods.isClosed = function (): boolean {
  return [OrderStatus.EXECUTED, OrderStatus.CANCELLED, OrderStatus.REJECTED, OrderStatus.EXPIRED].includes(
    this.status
  );
};

OrderSchema.methods.isPending = function (): boolean {
  return this.status === OrderStatus.PENDING;
};

OrderSchema.methods.getExecutionPercentage = function (): number {
  if (this.quantity === 0) return 0;
  return Math.round((this.executedQuantity / this.quantity) * 100);
};

// ============================================================================
// STATIC METHODS
// ============================================================================

OrderSchema.statics.findByUuid = function (uuid: string, tenantId: Types.ObjectId) {
  return this.findOne({
    uuid,
    tenant_id: tenantId,
    isDeleted: false,
  });
};

OrderSchema.statics.findOpenOrdersByUser = function (userId: Types.ObjectId, tenantId: Types.ObjectId) {
  return this.find({
    userId,
    tenant_id: tenantId,
    status: { $in: [OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.PARTIALLY_FILLED] },
    isDeleted: false,
  }).sort({ placedAt: -1 });
};

OrderSchema.statics.findBySymbol = function (
  symbol: string,
  userId: Types.ObjectId,
  tenantId: Types.ObjectId
) {
  return this.find({
    symbol: symbol.toUpperCase(),
    userId,
    tenant_id: tenantId,
    isDeleted: false,
  }).sort({ placedAt: -1 });
};

// ============================================================================
// PRE HOOKS
// ============================================================================

OrderSchema.pre('save', function (next) {
  // Update timestamps
  this.updatedAt = new Date();

  // Recalculate pending quantity
  this.pendingQuantity = this.quantity - this.executedQuantity;

  // Ensure non-negative values
  if (this.executedQuantity < 0) this.executedQuantity = 0;
  if (this.pendingQuantity < 0) this.pendingQuantity = 0;

  next();
});

// ============================================================================
// MODEL
// ============================================================================

export const Order = model<IOrder>('Order', OrderSchema);

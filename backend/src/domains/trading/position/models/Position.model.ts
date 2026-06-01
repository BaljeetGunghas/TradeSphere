/**
 * POSITION MODEL
 * Represents open positions for users
 * Tracks quantity, average price, and unrealized PnL
 */

import { Schema, Document, Types, model } from 'mongoose';
import { PositionStatus } from '../../../../common/types/enum.types';

// ============================================================================
// TYPESCRIPT INTERFACE
// ============================================================================

export interface IPosition extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  instrumentId: Types.ObjectId;
  symbol: string;

  // Quantity & Price
  quantity: number; // Net quantity (positive = long, negative = short)
  averageBuyPrice: number;
  averageSellPrice: number;
  buyQuantity: number;
  sellQuantity: number;

  // Market values
  lastPrice: number;
  currentValue: number; // Market value
  investedValue: number; // Cost basis

  // PnL
  unrealizedPnL: number;
  unrealizedPnLPercentage: number;
  realizedPnL: number;
  totalCharges: number;

  // Status
  isOpen: boolean;
  openedAt: Date;
  closedAt?: Date;

  // Audit
  createdAt: Date;
  updatedAt: Date;

  // Methods
  updatePrice(price: number): void;
  calculateUnrealizedPnL(): void;
  close(): void;
}

// ============================================================================
// MONGOOSE SCHEMA
// ============================================================================

const PositionSchema = new Schema<IPosition>(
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

    // Quantity & Price
    quantity: {
      type: Number,
      required: true,
      default: 0,
    },
    averageBuyPrice: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    averageSellPrice: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    buyQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    sellQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    // Market values
    lastPrice: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    currentValue: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    investedValue: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    // PnL
    unrealizedPnL: {
      type: Number,
      required: true,
      default: 0,
    },
    unrealizedPnLPercentage: {
      type: Number,
      required: true,
      default: 0,
    },
    realizedPnL: {
      type: Number,
      required: true,
      default: 0,
    },
    totalCharges: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    // Status
    isOpen: {
      type: Boolean,
      default: true,
      index: true,
    },
    openedAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    closedAt: {
      type: Date,
      sparse: true,
      index: true,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'positions',
  }
);

// ============================================================================
// COMPOUND INDEXES
// ============================================================================

// Unique: user + instrument
PositionSchema.index({ userId: 1, instrumentId: 1 }, { unique: true });

// Open positions for user
PositionSchema.index({ userId: 1, isOpen: 1 });

// Instrument positions
PositionSchema.index({ instrumentId: 1, isOpen: 1 });

// Tenant positions
PositionSchema.index({ tenant_id: 1, userId: 1, isOpen: 1 });

// ============================================================================
// INSTANCE METHODS
// ============================================================================

PositionSchema.methods.updatePrice = function (price: number): void {
  this.lastPrice = price;
  this.calculateUnrealizedPnL();
};

PositionSchema.methods.calculateUnrealizedPnL = function (): void {
  if (this.quantity === 0) {
    this.unrealizedPnL = 0;
    this.unrealizedPnLPercentage = 0;
    this.currentValue = 0;
    return;
  }

  this.currentValue = Math.abs(this.quantity) * this.lastPrice;

  if (this.quantity > 0) {
    // Long position
    this.unrealizedPnL = this.currentValue - this.investedValue;
  } else {
    // Short position
    this.unrealizedPnL = this.investedValue - this.currentValue;
  }

  if (this.investedValue > 0) {
    this.unrealizedPnLPercentage = (this.unrealizedPnL / this.investedValue) * 100;
  }
};

PositionSchema.methods.close = function (): void {
  this.isOpen = false;
  this.closedAt = new Date();
};

// ============================================================================
// STATIC METHODS
// ============================================================================

PositionSchema.statics.findOpenPositionsByUser = function (userId: Types.ObjectId, tenantId: Types.ObjectId) {
  return this.find({
    userId,
    tenant_id: tenantId,
    isOpen: true,
  }).populate('instrumentId');
};

PositionSchema.statics.findBySymbol = function (
  symbol: string,
  userId: Types.ObjectId,
  tenantId: Types.ObjectId
) {
  return this.findOne({
    symbol: symbol.toUpperCase(),
    userId,
    tenant_id: tenantId,
  });
};

// ============================================================================
// PRE HOOKS
// ============================================================================

PositionSchema.pre('save', function (next) {
  this.updatedAt = new Date();

  // Ensure non-negative values
  if (this.buyQuantity < 0) this.buyQuantity = 0;
  if (this.sellQuantity < 0) this.sellQuantity = 0;
  if (this.currentValue < 0) this.currentValue = 0;
  if (this.investedValue < 0) this.investedValue = 0;
  if (this.totalCharges < 0) this.totalCharges = 0;

  next();
});

// ============================================================================
// MODEL
// ============================================================================

export const Position = model<IPosition>('Position', PositionSchema);

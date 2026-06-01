/**
 * TRADING DOMAIN MODELS
 * Portfolio, Trade, PnL History, Order Execution, and related models
 */

import { Schema, Document, Types, model } from 'mongoose';
import { TradeStatus, TradeSide } from '../../../common/types/enum.types';

// ============================================================================
// PORTFOLIO MODEL
// ============================================================================

export interface IHolding {
  instrumentId: Types.ObjectId;
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  value: number;
  percentage: number;
  pnl: number;
}

export interface ISectorBreakdown {
  sector: string;
  value: number;
  percentage: number;
}

export interface IPortfolioDiversity {
  sectorBreakdown: ISectorBreakdown[];
  equityAllocation: number;
}

export interface IPortfolio extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;

  // Portfolio values
  totalInvested: number;
  currentValue: number;
  totalPnL: number;
  totalPnLPercentage: number;
  realizedPnL: number;
  unrealizedPnL: number;
  totalCharges: number;

  // Holdings
  holdings: IHolding[];

  // Diversity
  diversity: IPortfolioDiversity;

  // Rebalancing
  lastRebalancedAt?: Date;

  // Audit
  createdAt: Date;
  updatedAt: Date;

  // Methods
  recalculate(): Promise<void>;
}

const PortfolioSchema = new Schema<IPortfolio>(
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
      unique: true,
      index: true,
      ref: 'User',
    },

    // Portfolio values
    totalInvested: {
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
    totalPnL: {
      type: Number,
      required: true,
      default: 0,
    },
    totalPnLPercentage: {
      type: Number,
      required: true,
      default: 0,
    },
    realizedPnL: {
      type: Number,
      required: true,
      default: 0,
    },
    unrealizedPnL: {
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

    // Holdings
    holdings: [
      {
        instrumentId: {
          type: Schema.Types.ObjectId,
          required: true,
          ref: 'Instrument',
        },
        symbol: {
          type: String,
          required: true,
          uppercase: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        averagePrice: {
          type: Number,
          required: true,
          min: 0,
        },
        currentPrice: {
          type: Number,
          required: true,
          min: 0,
        },
        value: {
          type: Number,
          required: true,
          min: 0,
        },
        percentage: {
          type: Number,
          required: true,
          min: 0,
          max: 100,
        },
        pnl: {
          type: Number,
          required: true,
        },
      },
    ],

    // Diversity
    diversity: {
      sectorBreakdown: [
        {
          sector: {
            type: String,
            required: true,
          },
          value: {
            type: Number,
            required: true,
            min: 0,
          },
          percentage: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
          },
        },
      ],
      equityAllocation: {
        type: Number,
        required: true,
        default: 100,
        min: 0,
        max: 100,
      },
    },

    // Rebalancing
    lastRebalancedAt: {
      type: Date,
      sparse: true,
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
    collection: 'portfolios',
  }
);

PortfolioSchema.index({ tenant_id: 1, userId: 1 });

export const Portfolio = model<IPortfolio>('Portfolio', PortfolioSchema);

// ============================================================================
// TRADE MODEL
// ============================================================================

export interface ITrade extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  instrumentId: Types.ObjectId;
  symbol: string;

  // Order references
  entryOrderId: Types.ObjectId;
  exitOrderId?: Types.ObjectId;

  // Trade details
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  side: TradeSide;
  status: TradeStatus;

  // PnL
  pnl?: number;
  pnlPercentage?: number;
  chargesIncurred: number;
  netPnL?: number;

  // Duration
  holdingPeriod?: string; // e.g., "2d 4h 30m"

  // Notes
  notes?: string;

  // Timestamps
  entryTime: Date;
  exitTime?: Date;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const TradeSchema = new Schema<ITrade>(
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

    // Order references
    entryOrderId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Order',
    },
    exitOrderId: {
      type: Schema.Types.ObjectId,
      sparse: true,
      ref: 'Order',
    },

    // Trade details
    entryPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    exitPrice: {
      type: Number,
      sparse: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    side: {
      type: String,
      enum: Object.values(TradeSide),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(TradeStatus),
      default: TradeStatus.OPEN,
      required: true,
      index: true,
    },

    // PnL
    pnl: {
      type: Number,
      sparse: true,
    },
    pnlPercentage: {
      type: Number,
      sparse: true,
    },
    chargesIncurred: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    netPnL: {
      type: Number,
      sparse: true,
    },

    // Duration
    holdingPeriod: {
      type: String,
      sparse: true,
    },

    // Notes
    notes: {
      type: String,
      sparse: true,
      maxlength: 500,
    },

    // Timestamps
    entryTime: {
      type: Date,
      required: true,
      index: true,
    },
    exitTime: {
      type: Date,
      sparse: true,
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
    collection: 'trades',
  }
);

TradeSchema.index({ userId: 1, status: 1, entryTime: -1 });
TradeSchema.index({ userId: 1, instrumentId: 1 });
TradeSchema.index({ status: 1 });

export const Trade = model<ITrade>('Trade', TradeSchema);

// ============================================================================
// PNL HISTORY MODEL
// ============================================================================

export interface IPnLHistory extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  date: Date;

  // Daily values
  openingValue: number;
  closingValue: number;
  dailyPnL: number;
  dailyPnLPercentage: number;

  // Cumulative
  cumulativePnL: number;
  cumulativePnLPercentage: number;

  // Statistics
  largestGain: number;
  largestLoss: number;
  winRate: number;
  maxDrawdown: number;

  // Audit
  createdAt: Date;
}

const PnLHistorySchema = new Schema<IPnLHistory>(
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
    date: {
      type: Date,
      required: true,
      index: true,
    },

    // Daily values
    openingValue: {
      type: Number,
      required: true,
      min: 0,
    },
    closingValue: {
      type: Number,
      required: true,
      min: 0,
    },
    dailyPnL: {
      type: Number,
      required: true,
    },
    dailyPnLPercentage: {
      type: Number,
      required: true,
    },

    // Cumulative
    cumulativePnL: {
      type: Number,
      required: true,
    },
    cumulativePnLPercentage: {
      type: Number,
      required: true,
    },

    // Statistics
    largestGain: {
      type: Number,
      required: true,
    },
    largestLoss: {
      type: Number,
      required: true,
    },
    winRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    maxDrawdown: {
      type: Number,
      required: true,
      min: 0,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
  },
  {
    timestamps: false,
    collection: 'pnlHistory',
  }
);

PnLHistorySchema.index({ userId: 1, date: -1 }, { unique: true });
PnLHistorySchema.index({ date: 1 });

export const PnLHistory = model<IPnLHistory>('PnLHistory', PnLHistorySchema);

// ============================================================================
// ORDER EXECUTION MODEL
// ============================================================================

export interface IOrderExecution extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  orderId: Types.ObjectId;
  instrumentId: Types.ObjectId;
  symbol: string;

  // Execution details
  executionPrice: number;
  executionQuantity: number;
  executionValue: number;

  // Charges
  commission: number;
  stt: number;
  gst: number;
  netValue: number;

  // Timestamp
  executionTime: Date;

  // External reference
  externalTradeId?: string;
  externalExecutionId?: string;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const OrderExecutionSchema = new Schema<IOrderExecution>(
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
    orderId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Order',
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

    // Execution details
    executionPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    executionQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    executionValue: {
      type: Number,
      required: true,
      min: 0,
    },

    // Charges
    commission: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    stt: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    gst: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    netValue: {
      type: Number,
      required: true,
      min: 0,
    },

    // Timestamp
    executionTime: {
      type: Date,
      required: true,
      default: () => new Date(),
      index: true,
    },

    // External reference
    externalTradeId: {
      type: String,
      sparse: true,
    },
    externalExecutionId: {
      type: String,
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
    collection: 'orderExecutions',
  }
);

OrderExecutionSchema.index({ orderId: 1 });
OrderExecutionSchema.index({ userId: 1, executionTime: -1 });
OrderExecutionSchema.index({ instrumentId: 1, executionTime: -1 });

export const OrderExecution = model<IOrderExecution>('OrderExecution', OrderExecutionSchema);

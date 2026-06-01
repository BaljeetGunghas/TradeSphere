/**
 * MARKET DOMAIN MODELS
 * Instrument, Market Data, and related models
 */

import { Schema, Document, Types, model } from 'mongoose';
import { InstrumentType, ExchangeCode, MarketStatus, QuoteStatus } from '../../../common/types/enum.types';

// ============================================================================
// INSTRUMENT MODEL
// ============================================================================

export interface IInstrument extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;

  // Basic info
  symbol: string;
  name: string;
  isin: string;

  // Classification
  type: InstrumentType;
  exchangeCode: ExchangeCode;
  sector?: string;
  industry?: string;

  // Financials
  marketCap?: number;
  dividend?: number;
  faceValue?: number;
  bookValue?: number;
  eps?: number;
  pe?: number;
  pb?: number;

  // Price ranges
  week52High?: number;
  week52Low?: number;
  year52High?: number;
  year52Low?: number;

  // Trading info
  lotSize: number;
  tickSize: number;
  maxLotSize?: number;

  // Status
  isActive: boolean;
  description?: string;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const InstrumentSchema = new Schema<IInstrument>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // Basic info
    symbol: {
      type: String,
      required: true,
      unique: true,
      index: true,
      uppercase: true,
      maxlength: 10,
    },
    name: {
      type: String,
      required: true,
      index: true,
      maxlength: 100,
    },
    isin: {
      type: String,
      required: true,
      unique: true,
      index: true,
      maxlength: 12,
    },

    // Classification
    type: {
      type: String,
      enum: Object.values(InstrumentType),
      required: true,
      index: true,
    },
    exchangeCode: {
      type: String,
      enum: Object.values(ExchangeCode),
      required: true,
      index: true,
    },
    sector: {
      type: String,
      sparse: true,
      index: true,
    },
    industry: {
      type: String,
      sparse: true,
      index: true,
    },

    // Financials
    marketCap: {
      type: Number,
      sparse: true,
      min: 0,
    },
    dividend: {
      type: Number,
      sparse: true,
      min: 0,
    },
    faceValue: {
      type: Number,
      sparse: true,
      min: 0,
    },
    bookValue: {
      type: Number,
      sparse: true,
      min: 0,
    },
    eps: {
      type: Number,
      sparse: true,
    },
    pe: {
      type: Number,
      sparse: true,
      min: 0,
    },
    pb: {
      type: Number,
      sparse: true,
      min: 0,
    },

    // Price ranges
    week52High: {
      type: Number,
      sparse: true,
      min: 0,
    },
    week52Low: {
      type: Number,
      sparse: true,
      min: 0,
    },
    year52High: {
      type: Number,
      sparse: true,
      min: 0,
    },
    year52Low: {
      type: Number,
      sparse: true,
      min: 0,
    },

    // Trading info
    lotSize: {
      type: Number,
      required: true,
      min: 1,
    },
    tickSize: {
      type: Number,
      required: true,
      min: 0.01,
    },
    maxLotSize: {
      type: Number,
      sparse: true,
      min: 1,
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    description: {
      type: String,
      sparse: true,
      maxlength: 1000,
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
    collection: 'instruments',
  }
);

InstrumentSchema.index({ type: 1, exchangeCode: 1 });
InstrumentSchema.index({ sector: 1 });
InstrumentSchema.index({ isActive: 1 });

export const Instrument = model<IInstrument>('Instrument', InstrumentSchema);

// ============================================================================
// MARKET DATA MODEL
// ============================================================================

export interface IMarketData extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  instrumentId: Types.ObjectId;
  symbol: string;
  timestamp: Date;

  // OHLC
  open: number;
  high: number;
  low: number;
  close: number;

  // Volume
  volume: number;
  openInterest?: number;

  // Bid/Ask
  bid: number;
  ask: number;
  bidVolume: number;
  askVolume: number;

  // Trade info
  lastTradePrice: number;
  lastTradeVolume: number;
  lastTradeTime: Date;
  totalTrades: number;

  // Weighted average price
  vwap: number;

  // Circuit breaker
  upperCircuit?: number;
  lowerCircuit?: number;

  // Audit
  createdAt: Date;
  updatedAt: Date;
}

const MarketDataSchema = new Schema<IMarketData>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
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
    timestamp: {
      type: Date,
      required: true,
      index: true,
    },

    // OHLC
    open: {
      type: Number,
      required: true,
      min: 0,
    },
    high: {
      type: Number,
      required: true,
      min: 0,
    },
    low: {
      type: Number,
      required: true,
      min: 0,
    },
    close: {
      type: Number,
      required: true,
      min: 0,
    },

    // Volume
    volume: {
      type: Number,
      required: true,
      min: 0,
    },
    openInterest: {
      type: Number,
      sparse: true,
      min: 0,
    },

    // Bid/Ask
    bid: {
      type: Number,
      required: true,
      min: 0,
    },
    ask: {
      type: Number,
      required: true,
      min: 0,
    },
    bidVolume: {
      type: Number,
      required: true,
      min: 0,
    },
    askVolume: {
      type: Number,
      required: true,
      min: 0,
    },

    // Trade info
    lastTradePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    lastTradeVolume: {
      type: Number,
      required: true,
      min: 0,
    },
    lastTradeTime: {
      type: Date,
      required: true,
    },
    totalTrades: {
      type: Number,
      required: true,
      min: 0,
    },

    // Weighted average price
    vwap: {
      type: Number,
      required: true,
      min: 0,
    },

    // Circuit breaker
    upperCircuit: {
      type: Number,
      sparse: true,
      min: 0,
    },
    lowerCircuit: {
      type: Number,
      sparse: true,
      min: 0,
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
    collection: 'marketData',
  }
);

// Compound index for unique market data point per symbol per timestamp
MarketDataSchema.index({ instrumentId: 1, timestamp: 1 }, { unique: true });
MarketDataSchema.index({ symbol: 1, timestamp: 1 });
MarketDataSchema.index({ timestamp: 1 });

// TTL index - auto delete old market data after 90 days
MarketDataSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

export const MarketData = model<IMarketData>('MarketData', MarketDataSchema);

// ============================================================================
// WATCHLIST MODEL
// ============================================================================

export interface IWatchlistInstrument {
  instrumentId: Types.ObjectId;
  symbol: string;
  addedAt: Date;
}

export interface IWatchlist extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;

  // Details
  name: string;
  description?: string;

  // Instruments
  instruments: IWatchlistInstrument[];

  // Settings
  isDefault: boolean;
  isShared: boolean;
  sharedWith: Types.ObjectId[];
  order: number;

  // Audit
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt?: Date;
}

const WatchlistSchema = new Schema<IWatchlist>(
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

    // Details
    name: {
      type: String,
      required: true,
      maxlength: 100,
    },
    description: {
      type: String,
      sparse: true,
      maxlength: 500,
    },

    // Instruments
    instruments: [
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
        addedAt: {
          type: Date,
          default: () => new Date(),
        },
      },
    ],

    // Settings
    isDefault: {
      type: Boolean,
      default: false,
    },
    isShared: {
      type: Boolean,
      default: false,
    },
    sharedWith: {
      type: [Schema.Types.ObjectId],
      default: [],
      ref: 'User',
    },
    order: {
      type: Number,
      default: 0,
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
    deletedAt: {
      type: Date,
      sparse: true,
    },
  },
  {
    timestamps: false,
    collection: 'watchlists',
  }
);

WatchlistSchema.index({ tenant_id: 1, userId: 1, isDeleted: 1 });
WatchlistSchema.index({ userId: 1, isDefault: 1 });
WatchlistSchema.index({ isShared: 1 });

export const Watchlist = model<IWatchlist>('Watchlist', WatchlistSchema);

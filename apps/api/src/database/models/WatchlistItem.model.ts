import mongoose, { Document, Schema } from 'mongoose';

export interface IWatchlistItem extends Document {
  _id: string;
  watchlistId: string;
  instrumentId: string;
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  displayOrder: number;
  notes?: string;
  alerts?: Array<{
    type: 'PRICE_ABOVE' | 'PRICE_BELOW' | 'VOLUME_SURGE' | 'LIMIT_UP' | 'LIMIT_DOWN';
    value: number;
    enabled: boolean;
  }>;
  tags?: string[];
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const watchlistItemSchema = new Schema<IWatchlistItem>(
  {
    watchlistId: {
      type: String,
      required: true,
      index: true,
    },
    instrumentId: {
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
    displayOrder: {
      type: Number,
      required: true,
      index: true,
    },
    notes: {
      type: String,
      default: null,
    },
    alerts: [
      {
        type: {
          type: String,
          enum: ['PRICE_ABOVE', 'PRICE_BELOW', 'VOLUME_SURGE', 'LIMIT_UP', 'LIMIT_DOWN'],
        },
        value: Number,
        enabled: Boolean,
      },
    ],
    tags: [String],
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
    collection: 'watchlist_items',
  }
);

watchlistItemSchema.index({ watchlistId: 1, deletedAt: 1 });
watchlistItemSchema.index({ watchlistId: 1, displayOrder: 1 });
watchlistItemSchema.index({ symbol: 1, exchange: 1, deletedAt: 1 });
watchlistItemSchema.index({ tenantId: 1, deletedAt: 1 });

export default mongoose.model<IWatchlistItem>('WatchlistItem', watchlistItemSchema);

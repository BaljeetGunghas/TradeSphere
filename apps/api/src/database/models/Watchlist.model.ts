import mongoose, { Document, Schema } from 'mongoose';

export interface IWatchlist extends Document {
  _id: string;
  name: string;
  description?: string;
  ownerId: string;
  ownerType: 'SERVICE_PROVIDER' | 'CLIENT';
  isDefault: boolean;
  isPublic: boolean;
  isShared: boolean;
  isArchived: boolean;
  color?: string;
  sortOrder: number;
  itemCount: number;
  metadata?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const watchlistSchema = new Schema<IWatchlist>(
  {
    name: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
      default: null,
    },
    ownerId: {
      type: String,
      required: true,
      index: true,
    },
    ownerType: {
      type: String,
      enum: ['SERVICE_PROVIDER', 'CLIENT'],
      required: true,
      index: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },
    isShared: {
      type: Boolean,
      default: false,
      index: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    color: {
      type: String,
      default: null,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    itemCount: {
      type: Number,
      default: 0,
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
    collection: 'watchlists',
  }
);

watchlistSchema.index({ ownerId: 1, deletedAt: 1 });
watchlistSchema.index({ tenantId: 1, deletedAt: 1 });
watchlistSchema.index({ isPublic: 1, deletedAt: 1 });
watchlistSchema.index({ isDefault: 1, ownerId: 1, deletedAt: 1 });
watchlistSchema.index({ ownerType: 1, tenantId: 1, deletedAt: 1 });

export default mongoose.model<IWatchlist>('Watchlist', watchlistSchema);

import mongoose, { Document, Schema } from 'mongoose';

export interface IWatchlistShare extends Document {
  _id: string;
  watchlistId: string;
  providerId?: string;
  clientId?: string;
  shareType: 'PROVIDER' | 'CLIENT';
  permissions: Array<'VIEW' | 'EDIT' | 'DELETE' | 'SHARE'>;
  sharedBy: string;
  sharedAt: Date;
  expiresAt?: Date;
  isActive: boolean;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const watchlistShareSchema = new Schema<IWatchlistShare>(
  {
    watchlistId: {
      type: String,
      required: true,
      index: true,
    },
    providerId: {
      type: String,
      default: null,
      index: true,
    },
    clientId: {
      type: String,
      default: null,
      index: true,
    },
    shareType: {
      type: String,
      enum: ['PROVIDER', 'CLIENT'],
      required: true,
      index: true,
    },
    permissions: [
      {
        type: String,
        enum: ['VIEW', 'EDIT', 'DELETE', 'SHARE'],
      },
    ],
    sharedBy: {
      type: String,
      required: true,
      index: true,
    },
    sharedAt: {
      type: Date,
      default: () => new Date(),
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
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
    collection: 'watchlist_shares',
  }
);

watchlistShareSchema.index({ watchlistId: 1, deletedAt: 1 });
watchlistShareSchema.index({ clientId: 1, isActive: 1, deletedAt: 1 });
watchlistShareSchema.index({ providerId: 1, isActive: 1, deletedAt: 1 });
watchlistShareSchema.index({ tenantId: 1, deletedAt: 1 });

export default mongoose.model<IWatchlistShare>('WatchlistShare', watchlistShareSchema);

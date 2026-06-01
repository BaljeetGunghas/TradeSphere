export class CreateWatchlistRequest {
  name!: string;
  description?: string;
  isPublic?: boolean;
  color?: string;
}

export class UpdateWatchlistRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
  color?: string;
}

export class WatchlistResponse {
  _id!: string;
  name!: string;
  description?: string;
  ownerId!: string;
  ownerType!: string;
  isDefault!: boolean;
  isPublic!: boolean;
  isShared!: boolean;
  isArchived!: boolean;
  color?: string;
  itemCount!: number;
  createdAt!: Date;
  updatedAt!: Date;
}

export class AddItemRequest {
  instrumentId!: string;
  symbol!: string;
  exchange!: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  notes?: string;
}

export class WatchlistItemResponse {
  _id!: string;
  watchlistId!: string;
  instrumentId!: string;
  symbol!: string;
  exchange!: string;
  displayOrder!: number;
  notes?: string;
  alerts?: Array<{
    type: string;
    value: number;
    enabled: boolean;
  }>;
  tags?: string[];
  createdAt!: Date;
  updatedAt!: Date;
}

export class ReorderItemsRequest {
  items!: Array<{
    id: string;
    displayOrder: number;
  }>;
}

export class ShareWatchlistRequest {
  userId!: string;
  userType!: 'CLIENT' | 'SERVICE_PROVIDER';
  permissions!: string[];
  expiresAt?: Date;
}

export class WatchlistShareResponse {
  _id!: string;
  watchlistId!: string;
  clientId?: string;
  providerId?: string;
  shareType!: string;
  permissions!: string[];
  sharedBy!: string;
  sharedAt!: Date;
  expiresAt?: Date;
  isActive!: boolean;
}

export class WatchlistStatisticsResponse {
  watchlistId!: string;
  name!: string;
  totalItems!: number;
  itemsWithAlerts!: number;
  sharedWith!: number;
  isPublic!: boolean;
  isDefault!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class ImportWatchlistRequest {
  name!: string;
  data!: {
    watchlist?: {
      description?: string;
      color?: string;
      isPublic?: boolean;
    };
    items?: Array<{
      instrumentId?: string;
      symbol: string;
      exchange: string;
      notes?: string;
      tags?: string[];
      alerts?: Array<{
        type: string;
        value: number;
        enabled: boolean;
      }>;
    }>;
  };
}

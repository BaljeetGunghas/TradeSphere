import { BaseService } from './base';
import { Watchlist } from '@/types/client';
import { API_ENDPOINTS } from '@/constants/api';

export interface CreateWatchlistRequest {
  name: string;
  description?: string;
  isPublic?: boolean;
}

export interface UpdateWatchlistRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export class WatchlistService extends BaseService {
  async getWatchlists(): Promise<Watchlist[]> {
    return this.get<Watchlist[]>(API_ENDPOINTS.WATCHLISTS.LIST);
  }

  async getWatchlist(id: string): Promise<Watchlist> {
    return this.get<Watchlist>(API_ENDPOINTS.WATCHLISTS.DETAIL(id));
  }

  async createWatchlist(request: CreateWatchlistRequest): Promise<Watchlist> {
    return this.post<Watchlist>(API_ENDPOINTS.WATCHLISTS.CREATE, request);
  }

  async updateWatchlist(id: string, request: UpdateWatchlistRequest): Promise<Watchlist> {
    return this.patch<Watchlist>(API_ENDPOINTS.WATCHLISTS.UPDATE(id), request);
  }

  async deleteWatchlist(id: string): Promise<void> {
    await this.delete(API_ENDPOINTS.WATCHLISTS.DELETE(id));
  }
}

export const watchlistService = new WatchlistService();

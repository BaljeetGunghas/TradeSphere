import { v4 as uuidv4 } from 'uuid';
import WatchlistRepository from '../database/repositories/WatchlistRepository.js';
import WatchlistItemRepository from '../database/repositories/WatchlistItemRepository.js';
import WatchlistShareRepository from '../database/repositories/WatchlistShareRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('WatchlistService');

export default class WatchlistService {
  static async createWatchlist(data: any): Promise<any> {
    try {
      const watchlist = await WatchlistRepository.create({
        ...data,
        _id: uuidv4(),
      });
      return watchlist;
    } catch (error) {
      logger.error('Failed to create watchlist', error);
      throw error;
    }
  }

  static async getWatchlist(id: string, tenantId: string): Promise<any> {
    try {
      return await WatchlistRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get watchlist', error);
      throw error;
    }
  }

  static async listWatchlists(tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await WatchlistRepository.findAll(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list watchlists', error);
      throw error;
    }
  }

  static async listUserWatchlists(ownerId: string, ownerType: string, tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await WatchlistRepository.findByOwner(ownerId, ownerType, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list user watchlists', error);
      throw error;
    }
  }

  static async listPublicWatchlists(tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await WatchlistRepository.findPublic(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list public watchlists', error);
      throw error;
    }
  }

  static async listSharedWatchlists(tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await WatchlistRepository.findShared(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list shared watchlists', error);
      throw error;
    }
  }

  static async searchWatchlists(query: string, tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await WatchlistRepository.search(query, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to search watchlists', error);
      throw error;
    }
  }

  static async updateWatchlist(id: string, tenantId: string, data: any): Promise<any> {
    try {
      return await WatchlistRepository.update(id, tenantId, data);
    } catch (error) {
      logger.error('Failed to update watchlist', error);
      throw error;
    }
  }

  static async deleteWatchlist(id: string, tenantId: string): Promise<any> {
    try {
      await WatchlistItemRepository.deleteByWatchlistId(id, tenantId);
      await WatchlistShareRepository.deleteByWatchlistId(id, tenantId);
      return await WatchlistRepository.softDelete(id, tenantId);
    } catch (error) {
      logger.error('Failed to delete watchlist', error);
      throw error;
    }
  }

  static async archiveWatchlist(id: string, tenantId: string): Promise<any> {
    try {
      return await WatchlistRepository.archive(id, tenantId);
    } catch (error) {
      logger.error('Failed to archive watchlist', error);
      throw error;
    }
  }

  static async restoreWatchlist(id: string, tenantId: string): Promise<any> {
    try {
      return await WatchlistRepository.restore(id, tenantId);
    } catch (error) {
      logger.error('Failed to restore watchlist', error);
      throw error;
    }
  }

  static async cloneWatchlist(id: string, name: string, tenantId: string, ownerId: string, ownerType: string): Promise<any> {
    try {
      const original = await WatchlistRepository.findById(id, tenantId);
      if (!original) throw new Error('Watchlist not found');

      const cloned = await WatchlistRepository.create({
        _id: uuidv4(),
        name,
        description: original.description,
        ownerId,
        ownerType,
        tenantId,
        isDefault: false,
        isPublic: false,
        isShared: false,
        color: original.color,
      });

      const items = await WatchlistItemRepository.findByWatchlistId(id, tenantId);
      if (items.length > 0) {
        const clonedItems = items.map(item => ({
          ...item.toObject?.() || item,
          _id: uuidv4(),
          watchlistId: cloned._id,
        }));
        await WatchlistItemRepository.bulkCreate(clonedItems);
        await WatchlistRepository.updateItemCount(cloned._id, items.length);
      }

      return cloned;
    } catch (error) {
      logger.error('Failed to clone watchlist', error);
      throw error;
    }
  }

  static async setDefault(id: string, ownerId: string, tenantId: string): Promise<void> {
    try {
      await WatchlistRepository.setDefault(id, ownerId, tenantId);
    } catch (error) {
      logger.error('Failed to set default watchlist', error);
      throw error;
    }
  }

  static async getDefaultWatchlist(ownerId: string, tenantId: string): Promise<any> {
    try {
      return await WatchlistRepository.findDefault(ownerId, tenantId);
    } catch (error) {
      logger.error('Failed to get default watchlist', error);
      throw error;
    }
  }

  static async addItem(watchlistId: string, instrumentId: string, symbol: string, exchange: string, tenantId: string, notes?: string): Promise<any> {
    try {
      const existing = await WatchlistItemRepository.findBySymbol(symbol, exchange, watchlistId, tenantId);
      if (existing) throw new Error('Item already exists in watchlist');

      const maxOrder = await WatchlistItemRepository.getHighestDisplayOrder(watchlistId, tenantId);
      const item = await WatchlistItemRepository.create({
        _id: uuidv4(),
        watchlistId,
        instrumentId,
        symbol,
        exchange,
        displayOrder: maxOrder + 1,
        notes,
        tenantId,
      });

      const count = await WatchlistItemRepository.countByWatchlistId(watchlistId, tenantId);
      await WatchlistRepository.updateItemCount(watchlistId, count);

      return item;
    } catch (error) {
      logger.error('Failed to add item', error);
      throw error;
    }
  }

  static async removeItem(itemId: string, watchlistId: string, tenantId: string): Promise<any> {
    try {
      const item = await WatchlistItemRepository.softDelete(itemId, tenantId);
      const count = await WatchlistItemRepository.countByWatchlistId(watchlistId, tenantId);
      await WatchlistRepository.updateItemCount(watchlistId, count);
      return item;
    } catch (error) {
      logger.error('Failed to remove item', error);
      throw error;
    }
  }

  static async getItems(watchlistId: string, tenantId: string): Promise<any[]> {
    try {
      return await WatchlistItemRepository.findByWatchlistId(watchlistId, tenantId);
    } catch (error) {
      logger.error('Failed to get items', error);
      throw error;
    }
  }

  static async reorderItems(watchlistId: string, tenantId: string, items: Array<{ id: string; displayOrder: number }>): Promise<void> {
    try {
      await WatchlistItemRepository.reorder(watchlistId, tenantId, items);
    } catch (error) {
      logger.error('Failed to reorder items', error);
      throw error;
    }
  }

  static async bulkAddItems(watchlistId: string, tenantId: string, items: Array<{ instrumentId: string; symbol: string; exchange: string }>): Promise<any[]> {
    try {
      const maxOrder = await WatchlistItemRepository.getHighestDisplayOrder(watchlistId, tenantId);
      const itemsToAdd = items.map((item, idx) => ({
        _id: uuidv4(),
        watchlistId,
        instrumentId: item.instrumentId,
        symbol: item.symbol,
        exchange: item.exchange,
        displayOrder: maxOrder + idx + 1,
        tenantId,
      }));

      const created = await WatchlistItemRepository.bulkCreate(itemsToAdd);
      const count = await WatchlistItemRepository.countByWatchlistId(watchlistId, tenantId);
      await WatchlistRepository.updateItemCount(watchlistId, count);

      return created;
    } catch (error) {
      logger.error('Failed to bulk add items', error);
      throw error;
    }
  }

  static async bulkRemoveItems(itemIds: string[], watchlistId: string, tenantId: string): Promise<number> {
    try {
      const removed = await WatchlistItemRepository.bulkDelete(itemIds, tenantId);
      const count = await WatchlistItemRepository.countByWatchlistId(watchlistId, tenantId);
      await WatchlistRepository.updateItemCount(watchlistId, count);
      return removed;
    } catch (error) {
      logger.error('Failed to bulk remove items', error);
      throw error;
    }
  }

  static async shareWatchlist(watchlistId: string, userId: string, userType: string, permissions: string[], sharedBy: string, tenantId: string, expiresAt?: Date): Promise<any> {
    try {
      const existing = await WatchlistShareRepository.findByClientAndWatchlist(userId, watchlistId, tenantId);
      if (existing) throw new Error('Already shared with this user');

      return await WatchlistShareRepository.create({
        _id: uuidv4(),
        watchlistId,
        clientId: userType === 'CLIENT' ? userId : undefined,
        providerId: userType === 'SERVICE_PROVIDER' ? userId : undefined,
        shareType: userType === 'CLIENT' ? 'CLIENT' : 'PROVIDER',
        permissions,
        sharedBy,
        expiresAt,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to share watchlist', error);
      throw error;
    }
  }

  static async revokeAccess(shareId: string, tenantId: string): Promise<any> {
    try {
      return await WatchlistShareRepository.revokeAccess(shareId, tenantId);
    } catch (error) {
      logger.error('Failed to revoke access', error);
      throw error;
    }
  }

  static async getSharedWith(watchlistId: string, tenantId: string): Promise<any[]> {
    try {
      return await WatchlistShareRepository.findByWatchlistId(watchlistId, tenantId);
    } catch (error) {
      logger.error('Failed to get shared with', error);
      throw error;
    }
  }

  static async getSharedWatchlists(userId: string, tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await WatchlistShareRepository.findByClientId(userId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get shared watchlists', error);
      throw error;
    }
  }

  static async getWatchlistStatistics(watchlistId: string, tenantId: string): Promise<any> {
    try {
      const watchlist = await WatchlistRepository.findById(watchlistId, tenantId);
      if (!watchlist) throw new Error('Watchlist not found');

      const items = await WatchlistItemRepository.findByWatchlistId(watchlistId, tenantId);
      const shares = await WatchlistShareRepository.findByWatchlistId(watchlistId, tenantId);
      const itemsWithAlerts = await WatchlistItemRepository.findWithAlerts(watchlistId, tenantId);

      return {
        watchlistId,
        name: watchlist.name,
        totalItems: items.length,
        itemsWithAlerts: itemsWithAlerts.length,
        sharedWith: shares.length,
        isPublic: watchlist.isPublic,
        isDefault: watchlist.isDefault,
        createdAt: watchlist.createdAt,
        updatedAt: watchlist.updatedAt,
      };
    } catch (error) {
      logger.error('Failed to get statistics', error);
      throw error;
    }
  }

  static async hasPermission(watchlistId: string, userId: string, permission: string, tenantId: string): Promise<boolean> {
    try {
      return await WatchlistShareRepository.hasPermission(watchlistId, userId, permission, tenantId);
    } catch (error) {
      logger.error('Failed to check permission', error);
      throw error;
    }
  }

  static async updateItem(itemId: string, tenantId: string, data: any): Promise<any> {
    try {
      return await WatchlistItemRepository.update(itemId, tenantId, data);
    } catch (error) {
      logger.error('Failed to update item', error);
      throw error;
    }
  }

  static async exportWatchlist(watchlistId: string, tenantId: string): Promise<any> {
    try {
      const watchlist = await WatchlistRepository.findById(watchlistId, tenantId);
      if (!watchlist) throw new Error('Watchlist not found');

      const items = await WatchlistItemRepository.findByWatchlistId(watchlistId, tenantId);

      return {
        watchlist: {
          name: watchlist.name,
          description: watchlist.description,
          color: watchlist.color,
          isPublic: watchlist.isPublic,
        },
        items: items.map(item => ({
          symbol: item.symbol,
          exchange: item.exchange,
          notes: item.notes,
          tags: item.tags,
          alerts: item.alerts,
        })),
      };
    } catch (error) {
      logger.error('Failed to export watchlist', error);
      throw error;
    }
  }

  static async importWatchlist(name: string, data: any, ownerId: string, ownerType: string, tenantId: string): Promise<any> {
    try {
      const watchlist = await WatchlistRepository.create({
        _id: uuidv4(),
        name,
        description: data.watchlist?.description,
        color: data.watchlist?.color,
        ownerId,
        ownerType,
        tenantId,
        isPublic: data.watchlist?.isPublic || false,
        isDefault: false,
      });

      if (data.items && data.items.length > 0) {
        const items = data.items.map((item: any, idx: number) => ({
          _id: uuidv4(),
          watchlistId: watchlist._id,
          instrumentId: item.instrumentId || '',
          symbol: item.symbol,
          exchange: item.exchange,
          displayOrder: idx + 1,
          notes: item.notes,
          tags: item.tags,
          alerts: item.alerts,
          tenantId,
        }));

        await WatchlistItemRepository.bulkCreate(items);
        await WatchlistRepository.updateItemCount(watchlist._id, items.length);
      }

      return watchlist;
    } catch (error) {
      logger.error('Failed to import watchlist', error);
      throw error;
    }
  }
}

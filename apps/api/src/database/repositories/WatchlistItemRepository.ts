import WatchlistItem, { IWatchlistItem } from '../models/WatchlistItem.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('WatchlistItemRepository');

export default class WatchlistItemRepository {
  static async create(data: Partial<IWatchlistItem>): Promise<IWatchlistItem> {
    try {
      return await WatchlistItem.create(data);
    } catch (error) {
      logger.error('Failed to create watchlist item', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IWatchlistItem | null> {
    try {
      return await WatchlistItem.findOne({
        _id: id,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find watchlist item', error);
      throw error;
    }
  }

  static async findByWatchlistId(watchlistId: string, tenantId: string): Promise<IWatchlistItem[]> {
    try {
      return await WatchlistItem.find({
        watchlistId,
        tenantId,
        deletedAt: null,
      }).sort({ displayOrder: 1 });
    } catch (error) {
      logger.error('Failed to find items by watchlist', error);
      throw error;
    }
  }

  static async findBySymbol(symbol: string, exchange: string, watchlistId: string, tenantId: string): Promise<IWatchlistItem | null> {
    try {
      return await WatchlistItem.findOne({
        symbol,
        exchange,
        watchlistId,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find item by symbol', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IWatchlistItem>): Promise<IWatchlistItem | null> {
    try {
      return await WatchlistItem.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update watchlist item', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IWatchlistItem | null> {
    try {
      return await WatchlistItem.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete watchlist item', error);
      throw error;
    }
  }

  static async deleteByWatchlistId(watchlistId: string, tenantId: string): Promise<number> {
    try {
      const result = await WatchlistItem.updateMany(
        { watchlistId, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() }
      );
      return result.modifiedCount;
    } catch (error) {
      logger.error('Failed to delete items by watchlist', error);
      throw error;
    }
  }

  static async reorder(watchlistId: string, tenantId: string, items: Array<{ id: string; displayOrder: number }>): Promise<void> {
    try {
      const updates = items.map(item =>
        WatchlistItem.updateOne(
          { _id: item.id, watchlistId, tenantId, deletedAt: null },
          { displayOrder: item.displayOrder, updatedAt: new Date() }
        )
      );
      await Promise.all(updates);
    } catch (error) {
      logger.error('Failed to reorder items', error);
      throw error;
    }
  }

  static async bulkCreate(items: Partial<IWatchlistItem>[]): Promise<IWatchlistItem[]> {
    try {
      return await WatchlistItem.insertMany(items);
    } catch (error) {
      logger.error('Failed to bulk create items', error);
      throw error;
    }
  }

  static async bulkDelete(ids: string[], tenantId: string): Promise<number> {
    try {
      const result = await WatchlistItem.updateMany(
        { _id: { $in: ids }, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() }
      );
      return result.modifiedCount;
    } catch (error) {
      logger.error('Failed to bulk delete items', error);
      throw error;
    }
  }

  static async countByWatchlistId(watchlistId: string, tenantId: string): Promise<number> {
    try {
      return await WatchlistItem.countDocuments({
        watchlistId,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to count items', error);
      throw error;
    }
  }

  static async findWithAlerts(watchlistId: string, tenantId: string): Promise<IWatchlistItem[]> {
    try {
      return await WatchlistItem.find({
        watchlistId,
        tenantId,
        deletedAt: null,
        alerts: { $exists: true, $ne: [] },
      });
    } catch (error) {
      logger.error('Failed to find items with alerts', error);
      throw error;
    }
  }

  static async findByTag(tag: string, watchlistId: string, tenantId: string): Promise<IWatchlistItem[]> {
    try {
      return await WatchlistItem.find({
        watchlistId,
        tenantId,
        tags: tag,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find items by tag', error);
      throw error;
    }
  }

  static async searchInWatchlist(watchlistId: string, tenantId: string, query: string): Promise<IWatchlistItem[]> {
    try {
      const searchRegex = new RegExp(query, 'i');
      return await WatchlistItem.find({
        watchlistId,
        tenantId,
        deletedAt: null,
        $or: [{ symbol: searchRegex }, { notes: searchRegex }],
      });
    } catch (error) {
      logger.error('Failed to search items', error);
      throw error;
    }
  }

  static async getHighestDisplayOrder(watchlistId: string, tenantId: string): Promise<number> {
    try {
      const result = await WatchlistItem.findOne(
        { watchlistId, tenantId, deletedAt: null },
        { displayOrder: 1 }
      ).sort({ displayOrder: -1 });
      return result?.displayOrder ?? 0;
    } catch (error) {
      logger.error('Failed to get highest display order', error);
      throw error;
    }
  }
}

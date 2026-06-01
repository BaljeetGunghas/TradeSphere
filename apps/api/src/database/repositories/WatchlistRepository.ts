import Watchlist, { IWatchlist } from '../models/Watchlist.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('WatchlistRepository');

export default class WatchlistRepository {
  static async create(data: Partial<IWatchlist>): Promise<IWatchlist> {
    try {
      const watchlist = await Watchlist.create(data);
      return watchlist;
    } catch (error) {
      logger.error('Failed to create watchlist', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IWatchlist | null> {
    try {
      return await Watchlist.findOne({
        _id: id,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find watchlist by ID', error);
      throw error;
    }
  }

  static async findAll(tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlist[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Watchlist.find({ tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Watchlist.countDocuments({ tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find all watchlists', error);
      throw error;
    }
  }

  static async findByOwner(ownerId: string, ownerType: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlist[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Watchlist.find({ ownerId, ownerType, tenantId, deletedAt: null })
          .sort({ sortOrder: 1, createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Watchlist.countDocuments({ ownerId, ownerType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find watchlists by owner', error);
      throw error;
    }
  }

  static async findDefault(ownerId: string, tenantId: string): Promise<IWatchlist | null> {
    try {
      return await Watchlist.findOne({
        ownerId,
        tenantId,
        isDefault: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find default watchlist', error);
      throw error;
    }
  }

  static async findPublic(tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlist[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Watchlist.find({ tenantId, isPublic: true, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Watchlist.countDocuments({ tenantId, isPublic: true, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find public watchlists', error);
      throw error;
    }
  }

  static async search(query: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlist[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const searchRegex = new RegExp(query, 'i');
      const [data, total] = await Promise.all([
        Watchlist.find({
          tenantId,
          deletedAt: null,
          $or: [{ name: searchRegex }, { description: searchRegex }],
        })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Watchlist.countDocuments({
          tenantId,
          deletedAt: null,
          $or: [{ name: searchRegex }, { description: searchRegex }],
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to search watchlists', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IWatchlist>): Promise<IWatchlist | null> {
    try {
      return await Watchlist.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update watchlist', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IWatchlist | null> {
    try {
      return await Watchlist.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to soft delete watchlist', error);
      throw error;
    }
  }

  static async restore(id: string, tenantId: string): Promise<IWatchlist | null> {
    try {
      return await Watchlist.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: { $ne: null } },
        { deletedAt: null, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to restore watchlist', error);
      throw error;
    }
  }

  static async archive(id: string, tenantId: string): Promise<IWatchlist | null> {
    try {
      return await Watchlist.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { isArchived: true, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to archive watchlist', error);
      throw error;
    }
  }

  static async unarchive(id: string, tenantId: string): Promise<IWatchlist | null> {
    try {
      return await Watchlist.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { isArchived: false, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to unarchive watchlist', error);
      throw error;
    }
  }

  static async setDefault(id: string, ownerId: string, tenantId: string): Promise<void> {
    try {
      await Watchlist.updateMany(
        { ownerId, tenantId, deletedAt: null },
        { isDefault: false }
      );
      await Watchlist.updateOne(
        { _id: id, ownerId, tenantId, deletedAt: null },
        { isDefault: true, updatedAt: new Date() }
      );
    } catch (error) {
      logger.error('Failed to set default watchlist', error);
      throw error;
    }
  }

  static async updateItemCount(watchlistId: string, count: number): Promise<void> {
    try {
      await Watchlist.updateOne(
        { _id: watchlistId },
        { itemCount: count, updatedAt: new Date() }
      );
    } catch (error) {
      logger.error('Failed to update item count', error);
      throw error;
    }
  }

  static async bulkCreate(data: Partial<IWatchlist>[]): Promise<IWatchlist[]> {
    try {
      return await Watchlist.insertMany(data);
    } catch (error) {
      logger.error('Failed to bulk create watchlists', error);
      throw error;
    }
  }

  static async findByType(ownerType: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlist[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Watchlist.find({ ownerType, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Watchlist.countDocuments({ ownerType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find watchlists by type', error);
      throw error;
    }
  }

  static async findShared(tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlist[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Watchlist.find({ tenantId, isShared: true, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Watchlist.countDocuments({ tenantId, isShared: true, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find shared watchlists', error);
      throw error;
    }
  }
}

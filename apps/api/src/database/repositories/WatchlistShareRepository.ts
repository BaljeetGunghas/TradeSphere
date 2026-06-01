import WatchlistShare, { IWatchlistShare } from '../models/WatchlistShare.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('WatchlistShareRepository');

export default class WatchlistShareRepository {
  static async create(data: Partial<IWatchlistShare>): Promise<IWatchlistShare> {
    try {
      return await WatchlistShare.create(data);
    } catch (error) {
      logger.error('Failed to create watchlist share', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IWatchlistShare | null> {
    try {
      return await WatchlistShare.findOne({
        _id: id,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find watchlist share', error);
      throw error;
    }
  }

  static async findByWatchlistId(watchlistId: string, tenantId: string): Promise<IWatchlistShare[]> {
    try {
      return await WatchlistShare.find({
        watchlistId,
        tenantId,
        deletedAt: null,
        isActive: true,
      });
    } catch (error) {
      logger.error('Failed to find shares by watchlist', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlistShare[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        WatchlistShare.find({
          clientId,
          tenantId,
          deletedAt: null,
          isActive: true,
        })
          .sort({ sharedAt: -1 })
          .skip(skip)
          .limit(limit),
        WatchlistShare.countDocuments({
          clientId,
          tenantId,
          deletedAt: null,
          isActive: true,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find shares by client', error);
      throw error;
    }
  }

  static async findByProviderId(providerId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IWatchlistShare[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        WatchlistShare.find({
          providerId,
          tenantId,
          deletedAt: null,
          isActive: true,
        })
          .sort({ sharedAt: -1 })
          .skip(skip)
          .limit(limit),
        WatchlistShare.countDocuments({
          providerId,
          tenantId,
          deletedAt: null,
          isActive: true,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find shares by provider', error);
      throw error;
    }
  }

  static async findByClientAndWatchlist(clientId: string, watchlistId: string, tenantId: string): Promise<IWatchlistShare | null> {
    try {
      return await WatchlistShare.findOne({
        clientId,
        watchlistId,
        tenantId,
        deletedAt: null,
        isActive: true,
      });
    } catch (error) {
      logger.error('Failed to find share by client and watchlist', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IWatchlistShare>): Promise<IWatchlistShare | null> {
    try {
      return await WatchlistShare.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update watchlist share', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IWatchlistShare | null> {
    try {
      return await WatchlistShare.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date(), isActive: false },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete watchlist share', error);
      throw error;
    }
  }

  static async deleteByWatchlistId(watchlistId: string, tenantId: string): Promise<number> {
    try {
      const result = await WatchlistShare.updateMany(
        { watchlistId, tenantId },
        { deletedAt: new Date(), updatedAt: new Date(), isActive: false }
      );
      return result.modifiedCount;
    } catch (error) {
      logger.error('Failed to delete shares by watchlist', error);
      throw error;
    }
  }

  static async revokeAccess(id: string, tenantId: string): Promise<IWatchlistShare | null> {
    try {
      return await WatchlistShare.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { isActive: false, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to revoke access', error);
      throw error;
    }
  }

  static async revokeAllAccess(watchlistId: string, tenantId: string): Promise<number> {
    try {
      const result = await WatchlistShare.updateMany(
        { watchlistId, tenantId, deletedAt: null },
        { isActive: false, updatedAt: new Date() }
      );
      return result.modifiedCount;
    } catch (error) {
      logger.error('Failed to revoke all access', error);
      throw error;
    }
  }

  static async countSharedWith(watchlistId: string, tenantId: string): Promise<number> {
    try {
      return await WatchlistShare.countDocuments({
        watchlistId,
        tenantId,
        deletedAt: null,
        isActive: true,
      });
    } catch (error) {
      logger.error('Failed to count shared with', error);
      throw error;
    }
  }

  static async hasPermission(watchlistId: string, userId: string, permission: string, tenantId: string): Promise<boolean> {
    try {
      const share = await WatchlistShare.findOne({
        watchlistId,
        $or: [{ clientId: userId }, { providerId: userId }],
        tenantId,
        deletedAt: null,
        isActive: true,
        permissions: permission,
      });
      return !!share;
    } catch (error) {
      logger.error('Failed to check permission', error);
      throw error;
    }
  }

  static async findExpiredShares(tenantId: string): Promise<IWatchlistShare[]> {
    try {
      return await WatchlistShare.find({
        tenantId,
        expiresAt: { $lt: new Date() },
        isActive: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find expired shares', error);
      throw error;
    }
  }

  static async bulkCreate(shares: Partial<IWatchlistShare>[]): Promise<IWatchlistShare[]> {
    try {
      return await WatchlistShare.insertMany(shares);
    } catch (error) {
      logger.error('Failed to bulk create shares', error);
      throw error;
    }
  }
}

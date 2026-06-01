import { Request, Response } from 'express';
import WatchlistService from '../services/watchlist.service.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('WatchlistController');

export default class WatchlistController {
  static async createWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { name, description, isPublic, color } = req.body;
      const userId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const userRole = (req as any).user?.role;

      const ownerType = userRole === 'SERVICE_PROVIDER' ? 'SERVICE_PROVIDER' : 'CLIENT';

      const watchlist = await WatchlistService.createWatchlist({
        name,
        description,
        ownerId: userId,
        ownerType,
        isPublic: isPublic || false,
        color,
        tenantId,
        sortOrder: 0,
        itemCount: 0,
      });

      res.status(201).json({
        success: true,
        data: watchlist,
      });
    } catch (error) {
      logger.error('Failed to create watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'CREATE_FAILED', message: 'Failed to create watchlist' },
      });
    }
  }

  static async getWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const watchlist = await WatchlistService.getWatchlist(id, tenantId);
      if (!watchlist) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Watchlist not found' },
        });
        return;
      }

      res.json({
        success: true,
        data: watchlist,
      });
    } catch (error) {
      logger.error('Failed to get watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'GET_FAILED', message: 'Failed to get watchlist' },
      });
    }
  }

  static async listWatchlists(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const search = req.query.search as string;

      let result;
      if (search) {
        result = await WatchlistService.searchWatchlists(search, tenantId, page, limit);
      } else {
        result = await WatchlistService.listWatchlists(tenantId, page, limit);
      }

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to list watchlists', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to list watchlists' },
      });
    }
  }

  static async listMyWatchlists(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const userRole = (req as any).user?.role;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const ownerType = userRole === 'SERVICE_PROVIDER' ? 'SERVICE_PROVIDER' : 'CLIENT';

      const result = await WatchlistService.listUserWatchlists(userId, ownerType, tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to list my watchlists', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to list watchlists' },
      });
    }
  }

  static async listPublicWatchlists(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const result = await WatchlistService.listPublicWatchlists(tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to list public watchlists', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to list public watchlists' },
      });
    }
  }

  static async listSharedWatchlists(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const result = await WatchlistService.getSharedWatchlists(userId, tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to list shared watchlists', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to list shared watchlists' },
      });
    }
  }

  static async updateWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description, isPublic, color } = req.body;
      const tenantId = (req as any).tenantId;

      const updated = await WatchlistService.updateWatchlist(id, tenantId, {
        name,
        description,
        isPublic,
        color,
      });

      if (!updated) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Watchlist not found' },
        });
        return;
      }

      res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      logger.error('Failed to update watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'UPDATE_FAILED', message: 'Failed to update watchlist' },
      });
    }
  }

  static async deleteWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      await WatchlistService.deleteWatchlist(id, tenantId);

      res.json({
        success: true,
        message: 'Watchlist deleted',
      });
    } catch (error) {
      logger.error('Failed to delete watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'DELETE_FAILED', message: 'Failed to delete watchlist' },
      });
    }
  }

  static async cloneWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name } = req.body;
      const userId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const userRole = (req as any).user?.role;

      const ownerType = userRole === 'SERVICE_PROVIDER' ? 'SERVICE_PROVIDER' : 'CLIENT';

      const cloned = await WatchlistService.cloneWatchlist(id, name, tenantId, userId, ownerType);

      res.status(201).json({
        success: true,
        data: cloned,
      });
    } catch (error) {
      logger.error('Failed to clone watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'CLONE_FAILED', message: 'Failed to clone watchlist' },
      });
    }
  }

  static async archiveWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const archived = await WatchlistService.archiveWatchlist(id, tenantId);

      res.json({
        success: true,
        data: archived,
      });
    } catch (error) {
      logger.error('Failed to archive watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'ARCHIVE_FAILED', message: 'Failed to archive watchlist' },
      });
    }
  }

  static async restoreWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const restored = await WatchlistService.restoreWatchlist(id, tenantId);

      res.json({
        success: true,
        data: restored,
      });
    } catch (error) {
      logger.error('Failed to restore watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'RESTORE_FAILED', message: 'Failed to restore watchlist' },
      });
    }
  }

  static async setDefault(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      await WatchlistService.setDefault(id, userId, tenantId);

      res.json({
        success: true,
        message: 'Watchlist set as default',
      });
    } catch (error) {
      logger.error('Failed to set default', error);
      res.status(500).json({
        success: false,
        error: { code: 'SET_DEFAULT_FAILED', message: 'Failed to set default' },
      });
    }
  }

  static async addItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { instrumentId, symbol, exchange, notes } = req.body;
      const tenantId = (req as any).tenantId;

      const item = await WatchlistService.addItem(id, instrumentId, symbol, exchange, tenantId, notes);

      res.status(201).json({
        success: true,
        data: item,
      });
    } catch (error: any) {
      logger.error('Failed to add item', error);
      res.status(error.message.includes('already exists') ? 409 : 500).json({
        success: false,
        error: { code: 'ADD_ITEM_FAILED', message: error.message || 'Failed to add item' },
      });
    }
  }

  static async removeItem(req: Request, res: Response): Promise<void> {
    try {
      const { id, itemId } = req.params;
      const tenantId = (req as any).tenantId;

      await WatchlistService.removeItem(itemId, id, tenantId);

      res.json({
        success: true,
        message: 'Item removed',
      });
    } catch (error) {
      logger.error('Failed to remove item', error);
      res.status(500).json({
        success: false,
        error: { code: 'REMOVE_ITEM_FAILED', message: 'Failed to remove item' },
      });
    }
  }

  static async getItems(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const items = await WatchlistService.getItems(id, tenantId);

      res.json({
        success: true,
        data: items,
      });
    } catch (error) {
      logger.error('Failed to get items', error);
      res.status(500).json({
        success: false,
        error: { code: 'GET_ITEMS_FAILED', message: 'Failed to get items' },
      });
    }
  }

  static async reorderItems(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { items } = req.body;
      const tenantId = (req as any).tenantId;

      await WatchlistService.reorderItems(id, tenantId, items);

      res.json({
        success: true,
        message: 'Items reordered',
      });
    } catch (error) {
      logger.error('Failed to reorder items', error);
      res.status(500).json({
        success: false,
        error: { code: 'REORDER_FAILED', message: 'Failed to reorder items' },
      });
    }
  }

  static async bulkAddItems(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { items } = req.body;
      const tenantId = (req as any).tenantId;

      const created = await WatchlistService.bulkAddItems(id, tenantId, items);

      res.status(201).json({
        success: true,
        data: created,
      });
    } catch (error) {
      logger.error('Failed to bulk add items', error);
      res.status(500).json({
        success: false,
        error: { code: 'BULK_ADD_FAILED', message: 'Failed to bulk add items' },
      });
    }
  }

  static async bulkRemoveItems(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { itemIds } = req.body;
      const tenantId = (req as any).tenantId;

      const removed = await WatchlistService.bulkRemoveItems(itemIds, id, tenantId);

      res.json({
        success: true,
        removed,
      });
    } catch (error) {
      logger.error('Failed to bulk remove items', error);
      res.status(500).json({
        success: false,
        error: { code: 'BULK_REMOVE_FAILED', message: 'Failed to bulk remove items' },
      });
    }
  }

  static async shareWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { userId, userType, permissions, expiresAt } = req.body;
      const tenantId = (req as any).tenantId;
      const sharedBy = (req as any).user?.id;

      const share = await WatchlistService.shareWatchlist(id, userId, userType, permissions, sharedBy, tenantId, expiresAt);

      res.status(201).json({
        success: true,
        data: share,
      });
    } catch (error: any) {
      logger.error('Failed to share watchlist', error);
      res.status(error.message.includes('Already shared') ? 409 : 500).json({
        success: false,
        error: { code: 'SHARE_FAILED', message: error.message || 'Failed to share watchlist' },
      });
    }
  }

  static async revokeAccess(req: Request, res: Response): Promise<void> {
    try {
      const { id, shareId } = req.params;
      const tenantId = (req as any).tenantId;

      await WatchlistService.revokeAccess(shareId, tenantId);

      res.json({
        success: true,
        message: 'Access revoked',
      });
    } catch (error) {
      logger.error('Failed to revoke access', error);
      res.status(500).json({
        success: false,
        error: { code: 'REVOKE_FAILED', message: 'Failed to revoke access' },
      });
    }
  }

  static async getSharedWith(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const shares = await WatchlistService.getSharedWith(id, tenantId);

      res.json({
        success: true,
        data: shares,
      });
    } catch (error) {
      logger.error('Failed to get shared with', error);
      res.status(500).json({
        success: false,
        error: { code: 'GET_SHARED_FAILED', message: 'Failed to get shares' },
      });
    }
  }

  static async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const stats = await WatchlistService.getWatchlistStatistics(id, tenantId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Failed to get statistics', error);
      res.status(500).json({
        success: false,
        error: { code: 'STATS_FAILED', message: 'Failed to get statistics' },
      });
    }
  }

  static async exportWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const data = await WatchlistService.exportWatchlist(id, tenantId);

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      logger.error('Failed to export watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'EXPORT_FAILED', message: 'Failed to export watchlist' },
      });
    }
  }

  static async importWatchlist(req: Request, res: Response): Promise<void> {
    try {
      const { name, data } = req.body;
      const userId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const userRole = (req as any).user?.role;

      const ownerType = userRole === 'SERVICE_PROVIDER' ? 'SERVICE_PROVIDER' : 'CLIENT';

      const watchlist = await WatchlistService.importWatchlist(name, data, userId, ownerType, tenantId);

      res.status(201).json({
        success: true,
        data: watchlist,
      });
    } catch (error) {
      logger.error('Failed to import watchlist', error);
      res.status(500).json({
        success: false,
        error: { code: 'IMPORT_FAILED', message: 'Failed to import watchlist' },
      });
    }
  }
}

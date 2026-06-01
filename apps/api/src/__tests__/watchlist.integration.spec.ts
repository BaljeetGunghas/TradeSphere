import { describe, it, expect, beforeEach, vi } from 'vitest';
import WatchlistService from '../services/watchlist.service.js';
import WatchlistRepository from '../database/repositories/WatchlistRepository.js';
import WatchlistItemRepository from '../database/repositories/WatchlistItemRepository.js';
import WatchlistShareRepository from '../database/repositories/WatchlistShareRepository.js';

vi.mock('../database/repositories/WatchlistRepository.js');
vi.mock('../database/repositories/WatchlistItemRepository.js');
vi.mock('../database/repositories/WatchlistShareRepository.js');

describe('Watchlist Integration Tests', () => {
  const mockWatchlist = {
    _id: 'watch1',
    name: 'My Watchlist',
    description: 'Test',
    ownerId: 'user1',
    ownerType: 'CLIENT',
    isDefault: false,
    isPublic: false,
    isShared: false,
    isArchived: false,
    itemCount: 0,
    tenantId: 'tenant1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockItem = {
    _id: 'item1',
    watchlistId: 'watch1',
    instrumentId: 'inst1',
    symbol: 'INFY',
    exchange: 'NSE',
    displayOrder: 1,
    tenantId: 'tenant1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Complete Watchlist Workflow', () => {
    it('should create watchlist and add items', async () => {
      vi.spyOn(WatchlistRepository, 'create').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'findBySymbol').mockResolvedValue(null);
      vi.spyOn(WatchlistItemRepository, 'getHighestDisplayOrder').mockResolvedValue(0);
      vi.spyOn(WatchlistItemRepository, 'create').mockResolvedValue(mockItem as any);
      vi.spyOn(WatchlistItemRepository, 'countByWatchlistId').mockResolvedValue(1);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const watchlist = await WatchlistService.createWatchlist({
        name: 'My Watchlist',
        ownerId: 'user1',
        tenantId: 'tenant1',
      });

      expect(watchlist._id).toBe('watch1');

      const item = await WatchlistService.addItem('watch1', 'inst1', 'INFY', 'NSE', 'tenant1');

      expect(item.symbol).toBe('INFY');
      expect(WatchlistRepository.updateItemCount).toHaveBeenCalledWith('watch1', 1);
    });

    it('should clone watchlist with items', async () => {
      const cloned = { ...mockWatchlist, _id: 'watch2', name: 'Cloned' };

      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'findByWatchlistId').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistRepository, 'create').mockResolvedValue(cloned as any);
      vi.spyOn(WatchlistItemRepository, 'bulkCreate').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const result = await WatchlistService.cloneWatchlist('watch1', 'Cloned', 'tenant1', 'user1', 'CLIENT');

      expect(result._id).toBe('watch2');
      expect(WatchlistRepository.create).toHaveBeenCalled();
      expect(WatchlistItemRepository.bulkCreate).toHaveBeenCalled();
    });

    it('should export and import watchlist', async () => {
      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'findByWatchlistId').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistRepository, 'create').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'bulkCreate').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const exported = await WatchlistService.exportWatchlist('watch1', 'tenant1');

      expect(exported.items).toHaveLength(1);
      expect(exported.items[0].symbol).toBe('INFY');

      const imported = await WatchlistService.importWatchlist('Imported', exported, 'user2', 'CLIENT', 'tenant1');

      expect(imported).toBeDefined();
      expect(WatchlistItemRepository.bulkCreate).toHaveBeenCalled();
    });

    it('should share watchlist and check permissions', async () => {
      const share = {
        _id: 'share1',
        watchlistId: 'watch1',
        clientId: 'user2',
        shareType: 'CLIENT',
        permissions: ['VIEW', 'EDIT'],
        sharedBy: 'user1',
        sharedAt: new Date(),
        isActive: true,
        tenantId: 'tenant1',
      };

      vi.spyOn(WatchlistShareRepository, 'findByClientAndWatchlist').mockResolvedValue(null);
      vi.spyOn(WatchlistShareRepository, 'create').mockResolvedValue(share as any);
      vi.spyOn(WatchlistShareRepository, 'hasPermission').mockResolvedValue(true);

      const result = await WatchlistService.shareWatchlist('watch1', 'user2', 'CLIENT', ['VIEW', 'EDIT'], 'user1', 'tenant1');

      expect(result.clientId).toBe('user2');

      const hasPermission = await WatchlistService.hasPermission('watch1', 'user2', 'VIEW', 'tenant1');

      expect(hasPermission).toBe(true);
    });

    it('should manage watchlist lifecycle', async () => {
      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistRepository, 'archive').mockResolvedValue({ ...mockWatchlist, isArchived: true } as any);
      vi.spyOn(WatchlistRepository, 'restore').mockResolvedValue(mockWatchlist as any);

      let watchlist = await WatchlistService.getWatchlist('watch1', 'tenant1');
      expect(watchlist.isArchived).toBe(false);

      watchlist = await WatchlistService.archiveWatchlist('watch1', 'tenant1');
      expect(watchlist.isArchived).toBe(true);

      watchlist = await WatchlistService.restoreWatchlist('watch1', 'tenant1');
      expect(watchlist.isArchived).toBe(false);
    });

    it('should set default watchlist', async () => {
      vi.spyOn(WatchlistRepository, 'setDefault').mockResolvedValue(undefined);

      await WatchlistService.setDefault('watch1', 'user1', 'tenant1');

      expect(WatchlistRepository.setDefault).toHaveBeenCalledWith('watch1', 'user1', 'tenant1');
    });

    it('should bulk manage items', async () => {
      const items = [
        { instrumentId: 'inst1', symbol: 'INFY', exchange: 'NSE' },
        { instrumentId: 'inst2', symbol: 'RELIANCE', exchange: 'NSE' },
      ];

      vi.spyOn(WatchlistItemRepository, 'getHighestDisplayOrder').mockResolvedValue(0);
      vi.spyOn(WatchlistItemRepository, 'bulkCreate').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistItemRepository, 'countByWatchlistId').mockResolvedValue(2);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const created = await WatchlistService.bulkAddItems('watch1', 'tenant1', items);

      expect(created).toHaveLength(1);
      expect(WatchlistRepository.updateItemCount).toHaveBeenCalledWith('watch1', 2);

      vi.spyOn(WatchlistItemRepository, 'bulkDelete').mockResolvedValue(2);
      vi.spyOn(WatchlistItemRepository, 'countByWatchlistId').mockResolvedValue(0);

      const removed = await WatchlistService.bulkRemoveItems(['item1', 'item2'], 'watch1', 'tenant1');

      expect(removed).toBe(2);
      expect(WatchlistRepository.updateItemCount).toHaveBeenCalledWith('watch1', 0);
    });

    it('should get watchlist statistics', async () => {
      const share = {
        _id: 'share1',
        watchlistId: 'watch1',
        clientId: 'user2',
        shareType: 'CLIENT',
        permissions: ['VIEW'],
        sharedBy: 'user1',
        sharedAt: new Date(),
        isActive: true,
        tenantId: 'tenant1',
      };

      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'findByWatchlistId').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistShareRepository, 'findByWatchlistId').mockResolvedValue([share] as any);
      vi.spyOn(WatchlistItemRepository, 'findWithAlerts').mockResolvedValue([] as any);

      const stats = await WatchlistService.getWatchlistStatistics('watch1', 'tenant1');

      expect(stats.totalItems).toBe(1);
      expect(stats.sharedWith).toBe(1);
      expect(stats.itemsWithAlerts).toBe(0);
    });

    it('should delete watchlist cascade', async () => {
      vi.spyOn(WatchlistItemRepository, 'deleteByWatchlistId').mockResolvedValue(1);
      vi.spyOn(WatchlistShareRepository, 'deleteByWatchlistId').mockResolvedValue(1);
      vi.spyOn(WatchlistRepository, 'softDelete').mockResolvedValue(mockWatchlist as any);

      await WatchlistService.deleteWatchlist('watch1', 'tenant1');

      expect(WatchlistItemRepository.deleteByWatchlistId).toHaveBeenCalledWith('watch1', 'tenant1');
      expect(WatchlistShareRepository.deleteByWatchlistId).toHaveBeenCalledWith('watch1', 'tenant1');
      expect(WatchlistRepository.softDelete).toHaveBeenCalledWith('watch1', 'tenant1');
    });
  });

  describe('Search and Filter', () => {
    it('should search watchlists by name', async () => {
      vi.spyOn(WatchlistRepository, 'search').mockResolvedValue({
        data: [mockWatchlist],
        total: 1,
      } as any);

      const result = await WatchlistService.searchWatchlists('My', 'tenant1', 1, 50);

      expect(result.data).toHaveLength(1);
    });

    it('should list watchlists by owner', async () => {
      vi.spyOn(WatchlistRepository, 'findByOwner').mockResolvedValue({
        data: [mockWatchlist],
        total: 1,
      } as any);

      const result = await WatchlistService.listUserWatchlists('user1', 'CLIENT', 'tenant1', 1, 50);

      expect(result.data).toHaveLength(1);
    });

    it('should list public watchlists', async () => {
      vi.spyOn(WatchlistRepository, 'findPublic').mockResolvedValue({
        data: [mockWatchlist],
        total: 1,
      } as any);

      const result = await WatchlistService.listPublicWatchlists('tenant1', 1, 50);

      expect(result.data).toHaveLength(1);
    });
  });
});

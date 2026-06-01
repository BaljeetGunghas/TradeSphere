import { describe, it, expect, beforeEach, vi } from 'vitest';
import WatchlistService from '../watchlist.service.js';
import WatchlistRepository from '../../database/repositories/WatchlistRepository.js';
import WatchlistItemRepository from '../../database/repositories/WatchlistItemRepository.js';
import WatchlistShareRepository from '../../database/repositories/WatchlistShareRepository.js';

vi.mock('../../database/repositories/WatchlistRepository.js');
vi.mock('../../database/repositories/WatchlistItemRepository.js');
vi.mock('../../database/repositories/WatchlistShareRepository.js');

describe('WatchlistService', () => {
  const mockWatchlist = {
    _id: 'watch1',
    name: 'My Watchlist',
    description: 'Test watchlist',
    ownerId: 'user1',
    ownerType: 'CLIENT',
    isDefault: false,
    isPublic: false,
    isShared: false,
    isArchived: false,
    itemCount: 2,
    color: '#FF0000',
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
    notes: 'Test note',
    tenantId: 'tenant1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockShare = {
    _id: 'share1',
    watchlistId: 'watch1',
    clientId: 'user2',
    shareType: 'CLIENT',
    permissions: ['VIEW', 'EDIT'],
    sharedBy: 'user1',
    sharedAt: new Date(),
    isActive: true,
    tenantId: 'tenant1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createWatchlist', () => {
    it('should create watchlist', async () => {
      vi.spyOn(WatchlistRepository, 'create').mockResolvedValue(mockWatchlist as any);

      const result = await WatchlistService.createWatchlist({
        name: 'My Watchlist',
        ownerId: 'user1',
        tenantId: 'tenant1',
      });

      expect(result).toBeDefined();
      expect(result.name).toBe('My Watchlist');
    });
  });

  describe('getWatchlist', () => {
    it('should get watchlist by ID', async () => {
      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);

      const result = await WatchlistService.getWatchlist('watch1', 'tenant1');

      expect(result).toBeDefined();
      expect(result._id).toBe('watch1');
    });
  });

  describe('listWatchlists', () => {
    it('should list all watchlists', async () => {
      vi.spyOn(WatchlistRepository, 'findAll').mockResolvedValue({
        data: [mockWatchlist],
        total: 1,
      } as any);

      const result = await WatchlistService.listWatchlists('tenant1', 1, 50);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('searchWatchlists', () => {
    it('should search watchlists', async () => {
      vi.spyOn(WatchlistRepository, 'search').mockResolvedValue({
        data: [mockWatchlist],
        total: 1,
      } as any);

      const result = await WatchlistService.searchWatchlists('My', 'tenant1', 1, 50);

      expect(result.data).toHaveLength(1);
    });
  });

  describe('updateWatchlist', () => {
    it('should update watchlist', async () => {
      const updated = { ...mockWatchlist, name: 'Updated' };
      vi.spyOn(WatchlistRepository, 'update').mockResolvedValue(updated as any);

      const result = await WatchlistService.updateWatchlist('watch1', 'tenant1', { name: 'Updated' });

      expect(result.name).toBe('Updated');
    });
  });

  describe('deleteWatchlist', () => {
    it('should delete watchlist and related data', async () => {
      vi.spyOn(WatchlistItemRepository, 'deleteByWatchlistId').mockResolvedValue(2);
      vi.spyOn(WatchlistShareRepository, 'deleteByWatchlistId').mockResolvedValue(1);
      vi.spyOn(WatchlistRepository, 'softDelete').mockResolvedValue(mockWatchlist as any);

      const result = await WatchlistService.deleteWatchlist('watch1', 'tenant1');

      expect(result).toBeDefined();
      expect(WatchlistItemRepository.deleteByWatchlistId).toHaveBeenCalled();
      expect(WatchlistShareRepository.deleteByWatchlistId).toHaveBeenCalled();
    });
  });

  describe('cloneWatchlist', () => {
    it('should clone watchlist with items', async () => {
      const cloned = { ...mockWatchlist, _id: 'watch2', name: 'Cloned' };
      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'findByWatchlistId').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistRepository, 'create').mockResolvedValue(cloned as any);
      vi.spyOn(WatchlistItemRepository, 'bulkCreate').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const result = await WatchlistService.cloneWatchlist('watch1', 'Cloned', 'tenant1', 'user1', 'CLIENT');

      expect(result).toBeDefined();
      expect(WatchlistRepository.create).toHaveBeenCalled();
    });
  });

  describe('addItem', () => {
    it('should add item to watchlist', async () => {
      vi.spyOn(WatchlistItemRepository, 'findBySymbol').mockResolvedValue(null);
      vi.spyOn(WatchlistItemRepository, 'getHighestDisplayOrder').mockResolvedValue(0);
      vi.spyOn(WatchlistItemRepository, 'create').mockResolvedValue(mockItem as any);
      vi.spyOn(WatchlistItemRepository, 'countByWatchlistId').mockResolvedValue(1);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const result = await WatchlistService.addItem('watch1', 'inst1', 'INFY', 'NSE', 'tenant1');

      expect(result).toBeDefined();
      expect(result.symbol).toBe('INFY');
    });

    it('should throw error if item already exists', async () => {
      vi.spyOn(WatchlistItemRepository, 'findBySymbol').mockResolvedValue(mockItem as any);

      await expect(
        WatchlistService.addItem('watch1', 'inst1', 'INFY', 'NSE', 'tenant1')
      ).rejects.toThrow('Item already exists');
    });
  });

  describe('removeItem', () => {
    it('should remove item from watchlist', async () => {
      vi.spyOn(WatchlistItemRepository, 'softDelete').mockResolvedValue(mockItem as any);
      vi.spyOn(WatchlistItemRepository, 'countByWatchlistId').mockResolvedValue(1);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      await WatchlistService.removeItem('item1', 'watch1', 'tenant1');

      expect(WatchlistItemRepository.softDelete).toHaveBeenCalled();
    });
  });

  describe('getItems', () => {
    it('should get watchlist items', async () => {
      vi.spyOn(WatchlistItemRepository, 'findByWatchlistId').mockResolvedValue([mockItem] as any);

      const result = await WatchlistService.getItems('watch1', 'tenant1');

      expect(result).toHaveLength(1);
      expect(result[0].symbol).toBe('INFY');
    });
  });

  describe('reorderItems', () => {
    it('should reorder items', async () => {
      vi.spyOn(WatchlistItemRepository, 'reorder').mockResolvedValue(undefined);

      await WatchlistService.reorderItems('watch1', 'tenant1', [
        { id: 'item1', displayOrder: 2 },
        { id: 'item2', displayOrder: 1 },
      ]);

      expect(WatchlistItemRepository.reorder).toHaveBeenCalled();
    });
  });

  describe('bulkAddItems', () => {
    it('should bulk add items', async () => {
      vi.spyOn(WatchlistItemRepository, 'getHighestDisplayOrder').mockResolvedValue(0);
      vi.spyOn(WatchlistItemRepository, 'bulkCreate').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistItemRepository, 'countByWatchlistId').mockResolvedValue(1);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const result = await WatchlistService.bulkAddItems('watch1', 'tenant1', [
        { instrumentId: 'inst1', symbol: 'INFY', exchange: 'NSE' },
      ]);

      expect(result).toHaveLength(1);
    });
  });

  describe('shareWatchlist', () => {
    it('should share watchlist', async () => {
      vi.spyOn(WatchlistShareRepository, 'findByClientAndWatchlist').mockResolvedValue(null);
      vi.spyOn(WatchlistShareRepository, 'create').mockResolvedValue(mockShare as any);

      const result = await WatchlistService.shareWatchlist('watch1', 'user2', 'CLIENT', ['VIEW'], 'user1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.clientId).toBe('user2');
    });

    it('should throw error if already shared', async () => {
      vi.spyOn(WatchlistShareRepository, 'findByClientAndWatchlist').mockResolvedValue(mockShare as any);

      await expect(
        WatchlistService.shareWatchlist('watch1', 'user2', 'CLIENT', ['VIEW'], 'user1', 'tenant1')
      ).rejects.toThrow('Already shared');
    });
  });

  describe('getWatchlistStatistics', () => {
    it('should get statistics', async () => {
      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'findByWatchlistId').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistShareRepository, 'findByWatchlistId').mockResolvedValue([mockShare] as any);
      vi.spyOn(WatchlistItemRepository, 'findWithAlerts').mockResolvedValue([] as any);

      const result = await WatchlistService.getWatchlistStatistics('watch1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.totalItems).toBe(1);
      expect(result.sharedWith).toBe(1);
    });
  });

  describe('exportWatchlist', () => {
    it('should export watchlist data', async () => {
      vi.spyOn(WatchlistRepository, 'findById').mockResolvedValue(mockWatchlist as any);
      vi.spyOn(WatchlistItemRepository, 'findByWatchlistId').mockResolvedValue([mockItem] as any);

      const result = await WatchlistService.exportWatchlist('watch1', 'tenant1');

      expect(result).toBeDefined();
      expect(result.items).toHaveLength(1);
    });
  });

  describe('importWatchlist', () => {
    it('should import watchlist data', async () => {
      const cloned = { ...mockWatchlist, _id: 'watch2', name: 'Imported' };
      vi.spyOn(WatchlistRepository, 'create').mockResolvedValue(cloned as any);
      vi.spyOn(WatchlistItemRepository, 'bulkCreate').mockResolvedValue([mockItem] as any);
      vi.spyOn(WatchlistRepository, 'updateItemCount').mockResolvedValue(undefined);

      const result = await WatchlistService.importWatchlist('Imported', {
        watchlist: { description: 'Test' },
        items: [{ symbol: 'INFY', exchange: 'NSE' }],
      }, 'user1', 'CLIENT', 'tenant1');

      expect(result).toBeDefined();
      expect(result.name).toBe('Imported');
    });
  });
});

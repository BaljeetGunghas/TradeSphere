import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import NotificationService from '../services/notification.service.js';
import NotificationRepository from '../database/repositories/NotificationRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';

vi.mock('../database/repositories/NotificationRepository.js');
vi.mock('../database/repositories/UserRepository.js');

describe('Notification Integration Tests', () => {
  let service: NotificationService;
  let repository: any;
  let userRepository: any;

  const mockUser = { _id: 'user123', email: 'user@test.com' };
  const mockNotification = {
    _id: 'notif123',
    userId: 'user123',
    type: 'TRADE',
    title: 'Trade Executed',
    message: 'Your trade has been executed',
    status: 'PENDING',
    channels: ['IN_APP', 'EMAIL'],
    priority: 'MEDIUM',
  };

  beforeEach(() => {
    service = new NotificationService();
    repository = NotificationRepository;
    userRepository = UserRepository;

    vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Complete Notification Workflow', () => {
    it('should create, retrieve, and mark notification as read', async () => {
      vi.spyOn(repository, 'create').mockResolvedValue(mockNotification);
      vi.spyOn(repository, 'findById').mockResolvedValue(mockNotification);

      const created = await service.createNotification({
        userId: 'user123',
        type: 'TRADE',
        title: 'Trade Executed',
        message: 'Trade message',
        channels: ['IN_APP'],
      });

      expect(created.type).toBe('TRADE');

      const retrieved = await service.getNotificationById('notif123');
      expect(retrieved.userId).toBe('user123');

      const readNotif = { ...mockNotification, status: 'READ' };
      vi.spyOn(repository, 'markAsRead').mockResolvedValue(readNotif);

      const result = await service.markAsRead('notif123');
      expect(result.status).toBe('READ');
    });
  });

  describe('Notification Filtering', () => {
    it('should filter by type', async () => {
      const tradeNotif = [{ ...mockNotification, type: 'TRADE' }];
      vi.spyOn(repository, 'findByUserIdAndType').mockResolvedValue({
        data: tradeNotif,
        total: 1,
      });

      const result = await service.getNotificationsByType('user123', 'TRADE', 1, 10);

      expect(result.notifications).toHaveLength(1);
    });

    it('should filter by status', async () => {
      const unreadNotif = [{ ...mockNotification, status: 'PENDING' }];
      vi.spyOn(repository, 'filterByStatus').mockResolvedValue({
        data: unreadNotif,
        total: 1,
      });

      const result = await service.filterByStatus('user123', 'PENDING', 1, 10);

      expect(result.notifications).toHaveLength(1);
    });

    it('should filter by priority', async () => {
      const highPriority = [{ ...mockNotification, priority: 'HIGH' }];
      vi.spyOn(repository, 'filterByPriority').mockResolvedValue({
        data: highPriority,
        total: 1,
      });

      const result = await service.filterByPriority('user123', 'HIGH', 1, 10);

      expect(result.notifications).toHaveLength(1);
    });
  });

  describe('Bulk Operations', () => {
    it('should mark multiple as read', async () => {
      vi.spyOn(repository, 'markMultipleAsRead').mockResolvedValue(undefined);

      await service.markMultipleAsRead(['notif1', 'notif2', 'notif3']);

      expect(repository.markMultipleAsRead).toHaveBeenCalled();
    });

    it('should mark all as read', async () => {
      vi.spyOn(repository, 'markAllAsRead').mockResolvedValue(undefined);

      await service.markAllAsRead('user123');

      expect(repository.markAllAsRead).toHaveBeenCalledWith('user123');
    });

    it('should bulk create notifications', async () => {
      const notifications = [
        { userId: 'user1', type: 'TRADE', title: 'Trade 1', message: 'Msg', channels: ['IN_APP'] },
        { userId: 'user2', type: 'TRADE', title: 'Trade 2', message: 'Msg', channels: ['IN_APP'] },
      ];
      vi.spyOn(repository, 'bulkCreate').mockResolvedValue(notifications as any);

      const result = await service.bulkCreateNotifications(notifications);

      expect(result).toHaveLength(2);
    });
  });

  describe('Search and Pagination', () => {
    it('should search notifications', async () => {
      vi.spyOn(repository, 'search').mockResolvedValue({
        data: [mockNotification],
        total: 1,
      });

      const result = await service.searchNotifications('user123', 'Trade', 1, 10);

      expect(result.notifications).toHaveLength(1);
    });

    it('should get unread notifications', async () => {
      vi.spyOn(repository, 'findUnread').mockResolvedValue({
        data: [mockNotification],
        total: 1,
      });

      const result = await service.getUnreadNotifications('user123', 1, 10);

      expect(result.notifications).toHaveLength(1);
    });
  });

  describe('Statistics and Metrics', () => {
    it('should get unread count', async () => {
      vi.spyOn(repository, 'getUnreadCount').mockResolvedValue(3);

      const count = await service.getUnreadCount('user123');

      expect(count).toBe(3);
    });

    it('should get statistics', async () => {
      const stats = { total: 10, unread: 3, read: 7 };
      vi.spyOn(repository, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics('user123');

      expect(result.total).toBe(10);
      expect(result.unread).toBe(3);
    });

    it('should get notification history', async () => {
      const history = [mockNotification];
      vi.spyOn(repository, 'getNotificationHistory').mockResolvedValue(history);

      const result = await service.getNotificationHistory('user123', 50);

      expect(result).toHaveLength(1);
    });
  });

  describe('Notification Types', () => {
    it('should handle TRADE notifications', async () => {
      const tradeNotif = { ...mockNotification, type: 'TRADE' };
      vi.spyOn(repository, 'create').mockResolvedValue(tradeNotif);

      const result = await service.createNotification({
        userId: 'user123',
        type: 'TRADE',
        title: 'Trade',
        message: 'Message',
        channels: ['IN_APP'],
      });

      expect(result.type).toBe('TRADE');
    });

    it('should handle PORTFOLIO notifications', async () => {
      const portfolioNotif = { ...mockNotification, type: 'PORTFOLIO' };
      vi.spyOn(repository, 'create').mockResolvedValue(portfolioNotif);

      const result = await service.createNotification({
        userId: 'user123',
        type: 'PORTFOLIO',
        title: 'Portfolio',
        message: 'Message',
        channels: ['EMAIL'],
      });

      expect(result.type).toBe('PORTFOLIO');
    });
  });

  describe('Export Operations', () => {
    it('should export all notifications', async () => {
      const notifications = [mockNotification];
      vi.spyOn(repository, 'exportNotifications').mockResolvedValue(notifications);

      const result = await service.exportNotifications('user123');

      expect(result).toHaveLength(1);
    });
  });

  describe('Archive Operations', () => {
    it('should archive notification', async () => {
      const archived = { ...mockNotification, archived: true };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockNotification);
      vi.spyOn(repository, 'archive').mockResolvedValue(archived);

      const result = await service.archiveNotification('notif123');

      expect(result.archived).toBe(true);
    });

    it('should unarchive notification', async () => {
      const unarchived = { ...mockNotification, archived: false };
      vi.spyOn(repository, 'findById').mockResolvedValue({ ...mockNotification, archived: true });
      vi.spyOn(repository, 'unarchive').mockResolvedValue(unarchived);

      const result = await service.unarchiveNotification('notif123');

      expect(result.archived).toBe(false);
    });
  });

  describe('Delivery Tracking', () => {
    it('should record delivery status', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockNotification);
      vi.spyOn(repository, 'updateDeliveryStatus').mockResolvedValue(mockNotification);

      const result = await service.recordDelivery('notif123', 'EMAIL', 'DELIVERED');

      expect(result).toBeDefined();
    });
  });
});

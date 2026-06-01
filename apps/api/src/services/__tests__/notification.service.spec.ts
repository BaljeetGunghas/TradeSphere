import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import NotificationService from '../../services/notification.service.js';
import NotificationRepository from '../../database/repositories/NotificationRepository.js';
import UserRepository from '../../database/repositories/UserRepository.js';

vi.mock('../../database/repositories/NotificationRepository.js');
vi.mock('../../database/repositories/UserRepository.js');

describe('NotificationService', () => {
  let service: NotificationService;
  let repository: any;
  let userRepository: any;

  const mockUser = { _id: 'user123', email: 'user@test.com', name: 'Test User' };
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

  describe('createNotification', () => {
    it('should create a notification', async () => {
      vi.spyOn(repository, 'create').mockResolvedValue(mockNotification);

      const result = await service.createNotification({
        userId: 'user123',
        type: 'TRADE',
        title: 'Trade Executed',
        message: 'Your trade has been executed',
        channels: ['IN_APP', 'EMAIL'],
      });

      expect(result.type).toBe('TRADE');
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      await expect(
        service.createNotification({
          userId: 'invalid',
          type: 'TRADE',
          title: 'Trade',
          message: 'Trade message',
          channels: ['IN_APP'],
        })
      ).rejects.toThrow();
    });
  });

  describe('getNotificationById', () => {
    it('should get notification by ID', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockNotification);

      const result = await service.getNotificationById('notif123');

      expect(result.type).toBe('TRADE');
    });

    it('should throw error if not found', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(null);

      await expect(service.getNotificationById('invalid')).rejects.toThrow();
    });
  });

  describe('listNotifications', () => {
    it('should list notifications with pagination', async () => {
      vi.spyOn(repository, 'findByUserId').mockResolvedValue({
        data: [mockNotification],
        total: 1,
      });

      const result = await service.listNotifications('user123', 1, 10);

      expect(result.notifications).toHaveLength(1);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const readNotif = { ...mockNotification, status: 'READ' };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockNotification);
      vi.spyOn(repository, 'markAsRead').mockResolvedValue(readNotif);

      const result = await service.markAsRead('notif123');

      expect(result.status).toBe('READ');
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read', async () => {
      vi.spyOn(repository, 'markAllAsRead').mockResolvedValue(undefined);

      await service.markAllAsRead('user123');

      expect(repository.markAllAsRead).toHaveBeenCalledWith('user123');
    });
  });

  describe('deleteNotification', () => {
    it('should delete notification', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockNotification);
      vi.spyOn(repository, 'softDelete').mockResolvedValue(undefined);

      await service.deleteNotification('notif123');

      expect(repository.softDelete).toHaveBeenCalledWith('notif123');
    });
  });

  describe('getUnreadCount', () => {
    it('should get unread count', async () => {
      vi.spyOn(repository, 'getUnreadCount').mockResolvedValue(5);

      const result = await service.getUnreadCount('user123');

      expect(result).toBe(5);
    });
  });

  describe('getStatistics', () => {
    it('should get statistics', async () => {
      const stats = { total: 10, unread: 5, read: 5 };
      vi.spyOn(repository, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics('user123');

      expect(result.total).toBe(10);
    });
  });
});

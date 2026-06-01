import NotificationRepository from '../database/repositories/NotificationRepository.js';
import NotificationPreferenceRepository from '../database/repositories/NotificationPreferenceRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('NotificationService');

class NotificationService {
  private repository: any;
  private preferenceRepository: any;
  private userRepository: any;

  constructor() {
    this.repository = NotificationRepository;
    this.preferenceRepository = NotificationPreferenceRepository;
    this.userRepository = UserRepository;
  }

  async createNotification(data: {
    userId: string;
    type: string;
    title: string;
    message: string;
    channels: string[];
    priority?: string;
    data?: any;
    templateId?: string;
    templateVariables?: any;
  }) {
    const user = await this.userRepository.findById(data.userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const notificationData = {
      userId: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      channels: data.channels,
      priority: data.priority || 'MEDIUM',
      status: 'PENDING',
      data: data.data,
      templateId: data.templateId,
      templateVariables: data.templateVariables,
      recipient: {
        userId: data.userId,
        email: user.email,
        phone: (user as any).phone,
        language: (user as any).language || 'en',
      },
      sender: {
        name: 'System',
        type: 'SYSTEM',
      },
    };

    const notification = await this.repository.create(notificationData);
    logger.info(`Notification created for user ${data.userId}`, { notificationId: notification._id });
    return notification;
  }

  async getNotificationById(id: string) {
    const notification = await this.repository.findById(id);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);
    return notification;
  }

  async listNotifications(userId: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.findByUserId(userId, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      notifications: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getNotificationsByType(userId: string, type: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.findByUserIdAndType(userId, type, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      notifications: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getUnreadNotifications(userId: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.findUnread(userId, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      notifications: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async searchNotifications(userId: string, query: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.search(userId, query, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      notifications: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async filterByStatus(userId: string, status: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.filterByStatus(userId, status, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      notifications: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async filterByPriority(userId: string, priority: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.filterByPriority(userId, priority, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      notifications: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async markAsRead(id: string) {
    const notification = await this.repository.findById(id);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);

    const updated = await this.repository.markAsRead(id);
    logger.info(`Notification ${id} marked as read`);
    return updated;
  }

  async markMultipleAsRead(ids: string[]) {
    await this.repository.markMultipleAsRead(ids);
    logger.info(`${ids.length} notifications marked as read`);
  }

  async markAllAsRead(userId: string) {
    await this.repository.markAllAsRead(userId);
    logger.info(`All notifications for user ${userId} marked as read`);
  }

  async deleteNotification(id: string) {
    const notification = await this.repository.findById(id);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);

    await this.repository.softDelete(id);
    logger.info(`Notification ${id} deleted`);
  }

  async archiveNotification(id: string) {
    const notification = await this.repository.findById(id);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);

    const updated = await this.repository.archive(id);
    logger.info(`Notification ${id} archived`);
    return updated;
  }

  async unarchiveNotification(id: string) {
    const notification = await this.repository.findById(id);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);

    const updated = await this.repository.unarchive(id);
    logger.info(`Notification ${id} unarchived`);
    return updated;
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.repository.getUnreadCount(userId);
  }

  async getStatistics(userId: string) {
    return this.repository.getStatistics(userId);
  }

  async getNotificationHistory(userId: string, limit: number = 50) {
    return this.repository.getNotificationHistory(userId, limit);
  }

  async sendNotification(notificationId: string, channels: string[]) {
    const notification = await this.repository.findById(notificationId);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);

    const updated = await this.repository.update(notificationId, { status: 'SENT' });
    logger.info(`Notification ${notificationId} sent on channels: ${channels.join(', ')}`);
    return updated;
  }

  async recordDelivery(notificationId: string, channel: string, status: string, failureReason?: string) {
    const notification = await this.repository.findById(notificationId);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);

    const updated = await this.repository.updateDeliveryStatus(notificationId, channel, status, failureReason);
    return updated;
  }

  async retryFailedNotification(notificationId: string) {
    const notification = await this.repository.findById(notificationId);
    if (!notification) throw new AppError('NOTIFICATION_NOT_FOUND', 'Notification not found', 404);

    if (!notification.retry || notification.retry.count >= 3) {
      throw new AppError('MAX_RETRIES_REACHED', 'Maximum retries reached', 400);
    }

    const nextRetryAt = new Date(Date.now() + (notification.retry.count + 1) * 5 * 60 * 1000);
    const updated = await this.repository.incrementRetryCount(notificationId, nextRetryAt);
    logger.info(`Notification ${notificationId} scheduled for retry`, { attempt: notification.retry.count + 1 });
    return updated;
  }

  async bulkCreateNotifications(notifications: any[]) {
    const created = await this.repository.bulkCreate(notifications);
    logger.info(`${created.length} notifications created in bulk`);
    return created;
  }

  async bulkSendNotifications(userIds: string[], data: any) {
    const notifications = userIds.map((userId) => ({
      ...data,
      userId,
      status: 'PENDING',
    }));

    return this.bulkCreateNotifications(notifications);
  }

  async exportNotifications(userId: string) {
    return this.repository.exportNotifications(userId);
  }

  async getNotificationsByTemplate(templateId: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.getNotificationsByTemplate(templateId, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      notifications: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getFailedNotifications() {
    return this.repository.findFailedNotifications();
  }
}

export default NotificationService;

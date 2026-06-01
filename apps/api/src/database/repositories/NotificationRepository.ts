import Notification, { INotification } from '../models/Notification.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class NotificationRepository {
  async create(data: Partial<INotification>): Promise<INotification> {
    const notification = new Notification(data);
    return notification.save();
  }

  async findById(id: string): Promise<INotification | null> {
    return Notification.findById(id).where('deletedAt').equals(null);
  }

  async findByUserId(userId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find({ userId, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments({ userId, deletedAt: null }),
    ]);
    return { data: notifications, total };
  }

  async findByUserIdAndType(userId: string, type: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find({ userId, type, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments({ userId, type, deletedAt: null }),
    ]);
    return { data: notifications, total };
  }

  async findUnread(userId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find({ userId, status: { $ne: 'READ' }, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments({ userId, status: { $ne: 'READ' }, deletedAt: null }),
    ]);
    return { data: notifications, total };
  }

  async findAll(page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find({ deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments({ deletedAt: null }),
    ]);
    return { data: notifications, total };
  }

  async search(userId: string, query: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find(
        {
          userId,
          $or: [{ title: new RegExp(query, 'i') }, { message: new RegExp(query, 'i') }],
          deletedAt: null,
        },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments({
        userId,
        $or: [{ title: new RegExp(query, 'i') }, { message: new RegExp(query, 'i') }],
        deletedAt: null,
      }),
    ]);
    return { data: notifications, total };
  }

  async filterByStatus(userId: string, status: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find({ userId, status, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments({ userId, status, deletedAt: null }),
    ]);
    return { data: notifications, total };
  }

  async filterByPriority(userId: string, priority: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find({ userId, priority, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments({ userId, priority, deletedAt: null }),
    ]);
    return { data: notifications, total };
  }

  async update(id: string, data: Partial<INotification>): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(id, { ...data, updatedAt: new Date() }, { new: true });
  }

  async markAsRead(id: string): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(
      id,
      {
        status: 'READ',
        'delivery.inApp.readAt': new Date(),
        $push: {
          auditLog: {
            action: 'MARKED_AS_READ',
            performedBy: 'SYSTEM',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );
  }

  async markMultipleAsRead(ids: string[]): Promise<void> {
    await Notification.updateMany({ _id: { $in: ids } }, { status: 'READ', 'delivery.inApp.readAt': new Date() });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await Notification.updateMany({ userId, status: { $ne: 'READ' }, deletedAt: null }, { status: 'READ', 'delivery.inApp.readAt': new Date() });
  }

  async archive(id: string): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(id, { archived: true }, { new: true });
  }

  async unarchive(id: string): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(id, { archived: false }, { new: true });
  }

  async softDelete(id: string): Promise<void> {
    await Notification.findByIdAndUpdate(id, { deletedAt: new Date() });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return Notification.countDocuments({ userId, status: { $ne: 'READ' }, deletedAt: null });
  }

  async getStatistics(userId: string): Promise<any> {
    const stats = await Notification.aggregate([
      { $match: { userId, deletedAt: null } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          unread: { $sum: { $cond: [{ $ne: ['$status', 'READ'] }, 1, 0] } },
          read: { $sum: { $cond: [{ $eq: ['$status', 'READ'] }, 1, 0] } },
          byType: {
            $push: {
              type: '$type',
              count: 1,
            },
          },
          byPriority: {
            $push: {
              priority: '$priority',
              count: 1,
            },
          },
        },
      },
    ]);
    return stats[0] || {};
  }

  async getNotificationHistory(userId: string, limit: number = 50): Promise<INotification[]> {
    return Notification.find({ userId, deletedAt: null }).sort({ createdAt: -1 }).limit(limit);
  }

  async findFailedNotifications(): Promise<INotification[]> {
    return Notification.find({
      status: 'FAILED',
      deletedAt: null,
      'retry.count': { $lt: 3 },
    });
  }

  async updateDeliveryStatus(id: string, channel: string, status: string, failureReason?: string): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(
      id,
      {
        [`delivery.${channel.toLowerCase()}.status`]: status,
        [`delivery.${channel.toLowerCase()}.failureReason`]: failureReason,
        [`delivery.${channel.toLowerCase()}.sentAt`]: new Date(),
      },
      { new: true }
    );
  }

  async incrementRetryCount(id: string, nextRetryAt: Date): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(
      id,
      {
        $inc: { 'retry.count': 1 },
        'retry.lastAttemptAt': new Date(),
        'retry.nextRetryAt': nextRetryAt,
      },
      { new: true }
    );
  }

  async bulkCreate(notifications: Partial<INotification>[]): Promise<INotification[]> {
    return Notification.insertMany(notifications);
  }

  async findByRelatedEntity(entityType: string, entityId: string): Promise<INotification[]> {
    return Notification.find({
      'relatedEntity.type': entityType,
      'relatedEntity.id': entityId,
      deletedAt: null,
    });
  }

  async exportNotifications(userId: string): Promise<INotification[]> {
    return Notification.find({ userId, deletedAt: null }).sort({ createdAt: -1 });
  }

  async getNotificationsByTemplate(templateId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotification>> {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      Notification.find({ templateId, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Notification.countDocuments({ templateId, deletedAt: null }),
    ]);
    return { data: notifications, total };
  }

  async addAuditLog(id: string, action: string, performedBy: string, details?: any): Promise<INotification | null> {
    return Notification.findByIdAndUpdate(
      id,
      {
        $push: {
          auditLog: {
            action,
            performedBy,
            details,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );
  }
}

export default new NotificationRepository();

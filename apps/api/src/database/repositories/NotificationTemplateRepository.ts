import NotificationTemplate, { INotificationTemplate } from '../models/NotificationTemplate.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class NotificationTemplateRepository {
  async create(data: Partial<INotificationTemplate>): Promise<INotificationTemplate> {
    const template = new NotificationTemplate(data);
    return template.save();
  }

  async findById(id: string): Promise<INotificationTemplate | null> {
    return NotificationTemplate.findById(id).where('deletedAt').equals(null);
  }

  async findByCode(code: string): Promise<INotificationTemplate | null> {
    return NotificationTemplate.findOne({ code, deletedAt: null });
  }

  async findByType(type: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotificationTemplate>> {
    const skip = (page - 1) * limit;
    const [templates, total] = await Promise.all([
      NotificationTemplate.find({ type, isActive: true, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      NotificationTemplate.countDocuments({ type, isActive: true, deletedAt: null }),
    ]);
    return { data: templates, total };
  }

  async findAll(page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotificationTemplate>> {
    const skip = (page - 1) * limit;
    const [templates, total] = await Promise.all([
      NotificationTemplate.find({ deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      NotificationTemplate.countDocuments({ deletedAt: null }),
    ]);
    return { data: templates, total };
  }

  async findActive(page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotificationTemplate>> {
    const skip = (page - 1) * limit;
    const [templates, total] = await Promise.all([
      NotificationTemplate.find({ isActive: true, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      NotificationTemplate.countDocuments({ isActive: true, deletedAt: null }),
    ]);
    return { data: templates, total };
  }

  async search(query: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<INotificationTemplate>> {
    const skip = (page - 1) * limit;
    const [templates, total] = await Promise.all([
      NotificationTemplate.find(
        {
          $or: [{ code: new RegExp(query, 'i') }, { name: new RegExp(query, 'i') }],
          deletedAt: null,
        },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      NotificationTemplate.countDocuments({
        $or: [{ code: new RegExp(query, 'i') }, { name: new RegExp(query, 'i') }],
        deletedAt: null,
      }),
    ]);
    return { data: templates, total };
  }

  async update(id: string, data: Partial<INotificationTemplate>): Promise<INotificationTemplate | null> {
    return NotificationTemplate.findByIdAndUpdate(id, { ...data, updatedAt: new Date() }, { new: true });
  }

  async activate(id: string): Promise<INotificationTemplate | null> {
    return NotificationTemplate.findByIdAndUpdate(id, { isActive: true }, { new: true });
  }

  async deactivate(id: string): Promise<INotificationTemplate | null> {
    return NotificationTemplate.findByIdAndUpdate(id, { isActive: false }, { new: true });
  }

  async softDelete(id: string): Promise<void> {
    await NotificationTemplate.findByIdAndUpdate(id, { deletedAt: new Date() });
  }

  async findByChannel(channel: string): Promise<INotificationTemplate[]> {
    return NotificationTemplate.find({ channels: channel, isActive: true, deletedAt: null });
  }

  async getStatistics(): Promise<any> {
    const stats = await NotificationTemplate.aggregate([
      { $match: { deletedAt: null } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] } },
          inactive: { $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] } },
          byType: {
            $push: {
              type: '$type',
              count: 1,
            },
          },
        },
      },
    ]);
    return stats[0] || {};
  }

  async addAuditLog(id: string, action: string, performedBy: string, details?: any): Promise<INotificationTemplate | null> {
    return NotificationTemplate.findByIdAndUpdate(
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

  async findByTag(tag: string): Promise<INotificationTemplate[]> {
    return NotificationTemplate.find({ tags: tag, isActive: true, deletedAt: null });
  }
}

export default new NotificationTemplateRepository();

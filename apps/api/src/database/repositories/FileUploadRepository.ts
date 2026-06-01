import FileUpload, { IFileUpload } from '../models/FileUpload.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class FileUploadRepository {
  async create(data: Partial<IFileUpload>): Promise<IFileUpload> {
    const upload = new FileUpload(data);
    return upload.save();
  }

  async findById(id: string): Promise<IFileUpload | null> {
    return FileUpload.findById(id).where('deletedAt').equals(null);
  }

  async findByStorageKey(storageKey: string): Promise<IFileUpload | null> {
    return FileUpload.findOne({ storageKey, deletedAt: null });
  }

  async findByUserId(userId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IFileUpload>> {
    const skip = (page - 1) * limit;
    const [uploads, total] = await Promise.all([
      FileUpload.find({ userId, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      FileUpload.countDocuments({ userId, deletedAt: null }),
    ]);
    return { data: uploads, total };
  }

  async findByUserIdAndCategory(userId: string, category: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IFileUpload>> {
    const skip = (page - 1) * limit;
    const [uploads, total] = await Promise.all([
      FileUpload.find({ userId, category, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      FileUpload.countDocuments({ userId, category, deletedAt: null }),
    ]);
    return { data: uploads, total };
  }

  async findByStatus(status: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IFileUpload>> {
    const skip = (page - 1) * limit;
    const [uploads, total] = await Promise.all([
      FileUpload.find({ status, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      FileUpload.countDocuments({ status, deletedAt: null }),
    ]);
    return { data: uploads, total };
  }

  async findAll(page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IFileUpload>> {
    const skip = (page - 1) * limit;
    const [uploads, total] = await Promise.all([
      FileUpload.find({ deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      FileUpload.countDocuments({ deletedAt: null }),
    ]);
    return { data: uploads, total };
  }

  async search(query: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IFileUpload>> {
    const skip = (page - 1) * limit;
    const [uploads, total] = await Promise.all([
      FileUpload.find(
        {
          $or: [{ originalFileName: new RegExp(query, 'i') }, { fileName: new RegExp(query, 'i') }],
          deletedAt: null,
        },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      FileUpload.countDocuments({
        $or: [{ originalFileName: new RegExp(query, 'i') }, { fileName: new RegExp(query, 'i') }],
        deletedAt: null,
      }),
    ]);
    return { data: uploads, total };
  }

  async update(id: string, data: Partial<IFileUpload>): Promise<IFileUpload | null> {
    return FileUpload.findByIdAndUpdate(id, { ...data, updatedAt: new Date() }, { new: true });
  }

  async updateStatus(id: string, status: string): Promise<IFileUpload | null> {
    return FileUpload.findByIdAndUpdate(id, { status }, { new: true });
  }

  async updateSignedUrl(id: string, url: string, expiresAt: Date): Promise<IFileUpload | null> {
    return FileUpload.findByIdAndUpdate(id, { signedUrl: { url, expiresAt } }, { new: true });
  }

  async updateProcessingStatus(id: string, processingData: any): Promise<IFileUpload | null> {
    return FileUpload.findByIdAndUpdate(id, { processing: processingData }, { new: true });
  }

  async softDelete(id: string): Promise<void> {
    await FileUpload.findByIdAndUpdate(id, { deletedAt: new Date() });
  }

  async findByRelatedEntity(entityType: string, entityId: string): Promise<IFileUpload[]> {
    return FileUpload.find({
      'relatedEntity.type': entityType,
      'relatedEntity.id': entityId,
      deletedAt: null,
    });
  }

  async getStatistics(userId?: string): Promise<any> {
    const match: any = { deletedAt: null };
    if (userId) match.userId = userId;

    const stats = await FileUpload.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          totalSize: { $sum: '$size' },
          byCategory: {
            $push: {
              category: '$category',
              count: 1,
            },
          },
          byStatus: {
            $push: {
              status: '$status',
              count: 1,
            },
          },
        },
      },
    ]);

    return stats[0] || {};
  }

  async addAuditLog(id: string, action: string, performedBy: string, details?: any): Promise<IFileUpload | null> {
    return FileUpload.findByIdAndUpdate(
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

  async findExpiredSignedUrls(): Promise<IFileUpload[]> {
    return FileUpload.find({
      'signedUrl.expiresAt': { $lt: new Date() },
      deletedAt: null,
    });
  }

  async findOldTempFiles(olderThanDays: number = 7): Promise<IFileUpload[]> {
    const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);
    return FileUpload.find({
      category: 'TEMP',
      createdAt: { $lt: cutoffDate },
      deletedAt: null,
    });
  }

  async bulkUpdateStatus(ids: string[], status: string): Promise<void> {
    await FileUpload.updateMany({ _id: { $in: ids } }, { status });
  }

  async findPublicFiles(page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IFileUpload>> {
    const skip = (page - 1) * limit;
    const [uploads, total] = await Promise.all([
      FileUpload.find({ 'permissions.isPublic': true, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      FileUpload.countDocuments({ 'permissions.isPublic': true, deletedAt: null }),
    ]);
    return { data: uploads, total };
  }
}

export default new FileUploadRepository();

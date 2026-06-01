import LearningProgress, { ILearningProgress } from '../models/LearningProgress.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('LearningProgressRepository');

export default class LearningProgressRepository {
  static async create(data: Partial<ILearningProgress>): Promise<ILearningProgress> {
    try {
      return await LearningProgress.create(data);
    } catch (error) {
      logger.error('Failed to create learning progress', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ILearningProgress | null> {
    try {
      return await LearningProgress.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find learning progress', error);
      throw error;
    }
  }

  static async findByClientAndCourse(
    clientId: string,
    courseId: string,
    tenantId: string
  ): Promise<ILearningProgress | null> {
    try {
      return await LearningProgress.findOne({
        clientId,
        courseId,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find progress by client and course', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ILearningProgress[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        LearningProgress.find({ clientId, tenantId, deletedAt: null })
          .sort({ lastAccessedAt: -1 })
          .skip(skip)
          .limit(limit),
        LearningProgress.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find progress by client', error);
      throw error;
    }
  }

  static async findByProvider(
    providerId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ILearningProgress[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        LearningProgress.find({ providerId, tenantId, deletedAt: null })
          .sort({ completionPercent: -1 })
          .skip(skip)
          .limit(limit),
        LearningProgress.countDocuments({ providerId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find progress by provider', error);
      throw error;
    }
  }

  static async getCompletedCourses(
    clientId: string,
    tenantId: string
  ): Promise<ILearningProgress[]> {
    try {
      return await LearningProgress.find({
        clientId,
        status: 'COMPLETED',
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to get completed courses', error);
      throw error;
    }
  }

  static async getInProgressCourses(
    clientId: string,
    tenantId: string
  ): Promise<ILearningProgress[]> {
    try {
      return await LearningProgress.find({
        clientId,
        status: { $in: ['ENROLLED', 'IN_PROGRESS'] },
        tenantId,
        deletedAt: null,
      }).sort({ lastAccessedAt: -1 });
    } catch (error) {
      logger.error('Failed to get in-progress courses', error);
      throw error;
    }
  }

  static async getProviderStats(providerId: string, tenantId: string): Promise<any> {
    try {
      const result = await LearningProgress.aggregate([
        {
          $match: {
            providerId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalEnrollments: { $sum: 1 },
            completedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] },
            },
            avgCompletion: { $avg: '$completionPercent' },
            totalTimeSpent: { $sum: '$totalTimeSpent' },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get provider stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ILearningProgress>
  ): Promise<ILearningProgress | null> {
    try {
      return await LearningProgress.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update learning progress', error);
      throw error;
    }
  }

  static async addBookmark(
    id: string,
    tenantId: string,
    lessonId: string
  ): Promise<ILearningProgress | null> {
    try {
      return await LearningProgress.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $addToSet: { bookmarkedLessons: lessonId }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to add bookmark', error);
      throw error;
    }
  }

  static async removeBookmark(
    id: string,
    tenantId: string,
    lessonId: string
  ): Promise<ILearningProgress | null> {
    try {
      return await LearningProgress.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $pull: { bookmarkedLessons: lessonId }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to remove bookmark', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ILearningProgress | null> {
    try {
      return await LearningProgress.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete learning progress', error);
      throw error;
    }
  }
}

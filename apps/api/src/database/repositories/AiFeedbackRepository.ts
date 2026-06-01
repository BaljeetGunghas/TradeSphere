import AiFeedback, { IAiFeedback } from '../models/AiFeedback.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AiFeedbackRepository');

export default class AiFeedbackRepository {
  static async create(data: Partial<IAiFeedback>): Promise<IAiFeedback> {
    try {
      return await AiFeedback.create(data);
    } catch (error) {
      logger.error('Failed to create feedback', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IAiFeedback | null> {
    try {
      return await AiFeedback.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find feedback', error);
      throw error;
    }
  }

  static async findByUser(
    userId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiFeedback[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiFeedback.find({ userId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AiFeedback.countDocuments({ userId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find feedback by user', error);
      throw error;
    }
  }

  static async findByRecommendation(
    recommendationId: string,
    tenantId: string
  ): Promise<IAiFeedback[]> {
    try {
      return await AiFeedback.find({
        recommendationId,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find feedback by recommendation', error);
      throw error;
    }
  }

  static async getFeedbackStats(tenantId: string): Promise<any> {
    try {
      const result = await AiFeedback.aggregate([
        {
          $match: {
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalFeedback: { $sum: 1 },
            helpful: {
              $sum: { $cond: [{ $eq: ['$feedbackType', 'HELPFUL'] }, 1, 0] },
            },
            unhelpful: {
              $sum: { $cond: [{ $eq: ['$feedbackType', 'UNHELPFUL'] }, 1, 0] },
            },
            avgRating: { $avg: '$rating' },
            avgAccuracy: { $avg: '$accuracy' },
            recommendationFollowRate: {
              $avg: { $cond: ['$followedRecommendation', 1, 0] },
            },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get feedback stats', error);
      throw error;
    }
  }

  static async getRecommendationFeedbackStats(
    recommendationId: string,
    tenantId: string
  ): Promise<any> {
    try {
      const result = await AiFeedback.aggregate([
        {
          $match: {
            recommendationId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalFeedback: { $sum: 1 },
            avgRating: { $avg: '$rating' },
            followedCount: {
              $sum: { $cond: ['$followedRecommendation', 1, 0] },
            },
            positiveResults: {
              $sum: { $cond: [{ $eq: ['$result', 'POSITIVE'] }, 1, 0] },
            },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get recommendation feedback stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IAiFeedback>
  ): Promise<IAiFeedback | null> {
    try {
      return await AiFeedback.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update feedback', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAiFeedback | null> {
    try {
      return await AiFeedback.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete feedback', error);
      throw error;
    }
  }
}

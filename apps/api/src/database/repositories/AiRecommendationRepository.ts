import AiRecommendation, { IAiRecommendation } from '../models/AiRecommendation.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AiRecommendationRepository');

export default class AiRecommendationRepository {
  static async create(data: Partial<IAiRecommendation>): Promise<IAiRecommendation> {
    try {
      return await AiRecommendation.create(data);
    } catch (error) {
      logger.error('Failed to create recommendation', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IAiRecommendation | null> {
    try {
      return await AiRecommendation.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find recommendation', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiRecommendation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiRecommendation.find({ clientId, tenantId, deletedAt: null })
          .sort({ priority: -1, generatedAt: -1 })
          .skip(skip)
          .limit(limit),
        AiRecommendation.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find recommendations by client', error);
      throw error;
    }
  }

  static async findByType(
    recommendationType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiRecommendation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiRecommendation.find({ recommendationType, tenantId, status: 'NEW', deletedAt: null })
          .sort({ score: -1 })
          .skip(skip)
          .limit(limit),
        AiRecommendation.countDocuments({ recommendationType, tenantId, status: 'NEW', deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find recommendations by type', error);
      throw error;
    }
  }

  static async findByStatus(
    status: string,
    clientId: string,
    tenantId: string
  ): Promise<IAiRecommendation[]> {
    try {
      return await AiRecommendation.find({
        clientId,
        status,
        tenantId,
        deletedAt: null,
      }).sort({ generatedAt: -1 });
    } catch (error) {
      logger.error('Failed to find recommendations by status', error);
      throw error;
    }
  }

  static async getAcceptanceStats(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await AiRecommendation.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            accepted: {
              $sum: { $cond: [{ $eq: ['$status', 'ACCEPTED'] }, 1, 0] },
            },
            implemented: {
              $sum: { $cond: [{ $eq: ['$status', 'IMPLEMENTED'] }, 1, 0] },
            },
            avgScore: { $avg: '$score' },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get acceptance stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IAiRecommendation>
  ): Promise<IAiRecommendation | null> {
    try {
      return await AiRecommendation.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update recommendation', error);
      throw error;
    }
  }

  static async markViewed(id: string, tenantId: string): Promise<IAiRecommendation | null> {
    try {
      return await AiRecommendation.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { status: 'VIEWED', viewedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to mark recommendation as viewed', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAiRecommendation | null> {
    try {
      return await AiRecommendation.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete recommendation', error);
      throw error;
    }
  }
}

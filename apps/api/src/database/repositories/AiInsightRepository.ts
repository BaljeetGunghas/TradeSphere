import AiInsight, { IAiInsight } from '../models/AiInsight.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AiInsightRepository');

export default class AiInsightRepository {
  static async create(data: Partial<IAiInsight>): Promise<IAiInsight> {
    try {
      return await AiInsight.create(data);
    } catch (error) {
      logger.error('Failed to create insight', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IAiInsight | null> {
    try {
      return await AiInsight.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find insight', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiInsight[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiInsight.find({ clientId, tenantId, isActive: true, deletedAt: null })
          .sort({ severity: -1, generatedAt: -1 })
          .skip(skip)
          .limit(limit),
        AiInsight.countDocuments({ clientId, tenantId, isActive: true, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find insights by client', error);
      throw error;
    }
  }

  static async findByType(
    insightType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiInsight[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiInsight.find({ insightType, tenantId, isActive: true, deletedAt: null })
          .sort({ severity: -1, generatedAt: -1 })
          .skip(skip)
          .limit(limit),
        AiInsight.countDocuments({ insightType, tenantId, isActive: true, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find insights by type', error);
      throw error;
    }
  }

  static async getCriticalInsights(
    clientId: string,
    tenantId: string
  ): Promise<IAiInsight[]> {
    try {
      return await AiInsight.find({
        clientId,
        severity: 'CRITICAL',
        tenantId,
        isActive: true,
        deletedAt: null,
      }).sort({ generatedAt: -1 });
    } catch (error) {
      logger.error('Failed to get critical insights', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IAiInsight>
  ): Promise<IAiInsight | null> {
    try {
      return await AiInsight.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update insight', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAiInsight | null> {
    try {
      return await AiInsight.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete insight', error);
      throw error;
    }
  }
}

import AiPromptTemplate, { IAiPromptTemplate } from '../models/AiPromptTemplate.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AiPromptTemplateRepository');

export default class AiPromptTemplateRepository {
  static async create(data: Partial<IAiPromptTemplate>): Promise<IAiPromptTemplate> {
    try {
      return await AiPromptTemplate.create(data);
    } catch (error) {
      logger.error('Failed to create prompt template', error);
      throw error;
    }
  }

  static async findBySlug(slug: string, tenantId: string): Promise<IAiPromptTemplate | null> {
    try {
      return await AiPromptTemplate.findOne({ slug, tenantId, status: 'ACTIVE', deletedAt: null });
    } catch (error) {
      logger.error('Failed to find prompt template by slug', error);
      throw error;
    }
  }

  static async findByCategory(
    category: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiPromptTemplate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiPromptTemplate.find({ category, status: 'ACTIVE', tenantId, deletedAt: null })
          .sort({ usage: -1 })
          .skip(skip)
          .limit(limit),
        AiPromptTemplate.countDocuments({ category, status: 'ACTIVE', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find templates by category', error);
      throw error;
    }
  }

  static async findActive(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiPromptTemplate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiPromptTemplate.find({ status: 'ACTIVE', tenantId, deletedAt: null })
          .sort({ effectiveness: -1 })
          .skip(skip)
          .limit(limit),
        AiPromptTemplate.countDocuments({ status: 'ACTIVE', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find active templates', error);
      throw error;
    }
  }

  static async incrementUsage(id: string, tenantId: string): Promise<IAiPromptTemplate | null> {
    try {
      return await AiPromptTemplate.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { usage: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment template usage', error);
      throw error;
    }
  }

  static async updateEffectiveness(
    id: string,
    tenantId: string,
    effectiveness: number
  ): Promise<IAiPromptTemplate | null> {
    try {
      return await AiPromptTemplate.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { effectiveness, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update template effectiveness', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IAiPromptTemplate>
  ): Promise<IAiPromptTemplate | null> {
    try {
      return await AiPromptTemplate.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update prompt template', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAiPromptTemplate | null> {
    try {
      return await AiPromptTemplate.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete prompt template', error);
      throw error;
    }
  }
}

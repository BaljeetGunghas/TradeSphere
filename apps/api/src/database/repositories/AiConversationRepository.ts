import AiConversation, { IAiConversation } from '../models/AiConversation.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AiConversationRepository');

export default class AiConversationRepository {
  static async create(data: Partial<IAiConversation>): Promise<IAiConversation> {
    try {
      return await AiConversation.create(data);
    } catch (error) {
      logger.error('Failed to create conversation', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IAiConversation | null> {
    try {
      return await AiConversation.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find conversation', error);
      throw error;
    }
  }

  static async findByUser(
    userId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiConversation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiConversation.find({ userId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AiConversation.countDocuments({ userId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find conversations by user', error);
      throw error;
    }
  }

  static async findByType(
    type: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiConversation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiConversation.find({ type, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AiConversation.countDocuments({ type, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find conversations by type', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IAiConversation>
  ): Promise<IAiConversation | null> {
    try {
      return await AiConversation.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update conversation', error);
      throw error;
    }
  }

  static async incrementMessageCount(id: string, tenantId: string): Promise<IAiConversation | null> {
    try {
      return await AiConversation.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { messageCount: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment message count', error);
      throw error;
    }
  }

  static async updateTokensAndCost(
    id: string,
    tenantId: string,
    tokens: number,
    cost: number
  ): Promise<IAiConversation | null> {
    try {
      return await AiConversation.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          $inc: { totalTokens: tokens, estimatedCost: cost },
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update tokens and cost', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAiConversation | null> {
    try {
      return await AiConversation.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete conversation', error);
      throw error;
    }
  }
}

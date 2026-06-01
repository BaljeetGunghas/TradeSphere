import AiMessage, { IAiMessage } from '../models/AiMessage.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AiMessageRepository');

export default class AiMessageRepository {
  static async create(data: Partial<IAiMessage>): Promise<IAiMessage> {
    try {
      return await AiMessage.create(data);
    } catch (error) {
      logger.error('Failed to create message', error);
      throw error;
    }
  }

  static async findByConversation(
    conversationId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiMessage[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiMessage.find({ conversationId, tenantId, deletedAt: null })
          .sort({ createdAt: 1 })
          .skip(skip)
          .limit(limit),
        AiMessage.countDocuments({ conversationId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find messages by conversation', error);
      throw error;
    }
  }

  static async getConversationHistory(
    conversationId: string,
    tenantId: string,
    limit: number = 100
  ): Promise<IAiMessage[]> {
    try {
      return await AiMessage.find({ conversationId, tenantId, deletedAt: null })
        .sort({ createdAt: 1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get conversation history', error);
      throw error;
    }
  }

  static async getUserMessages(
    userId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAiMessage[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AiMessage.find({ userId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AiMessage.countDocuments({ userId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find user messages', error);
      throw error;
    }
  }

  static async getTokenStats(conversationId: string, tenantId: string): Promise<any> {
    try {
      const result = await AiMessage.aggregate([
        {
          $match: {
            conversationId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalTokens: { $sum: '$tokens' },
            totalCost: { $sum: '$cost' },
            messageCount: { $sum: 1 },
            avgTokensPerMessage: { $avg: '$tokens' },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get token stats', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAiMessage | null> {
    try {
      return await AiMessage.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete message', error);
      throw error;
    }
  }
}

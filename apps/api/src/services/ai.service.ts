import AiConversationRepository from '../database/repositories/AiConversationRepository.js';
import AiMessageRepository from '../database/repositories/AiMessageRepository.js';
import AiInsightRepository from '../database/repositories/AiInsightRepository.js';
import AiRecommendationRepository from '../database/repositories/AiRecommendationRepository.js';
import AiPromptTemplateRepository from '../database/repositories/AiPromptTemplateRepository.js';
import AiFeedbackRepository from '../database/repositories/AiFeedbackRepository.js';
import { AiProviderFactory } from './ai/providers/AiProviderFactory.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('AiService');

export default class AiService {
  static async chat(
    userId: string,
    conversationId: string,
    message: string,
    tenantId: string,
    provider?: string
  ) {
    try {
      const aiProvider = await AiProviderFactory.getAvailableProvider(provider);

      const conversation = await AiConversationRepository.findById(conversationId, tenantId);
      if (!conversation) throw new Error('Conversation not found');

      const history = await AiMessageRepository.getConversationHistory(conversationId, tenantId, 20);
      const messages = history.map(m => ({
        role: m.role.toLowerCase(),
        content: m.content,
      }));

      messages.push({ role: 'user', content: message });

      const response = await aiProvider.chat(messages, {
        model: conversation.model,
      });

      await AiMessageRepository.create({
        conversationId,
        userId,
        role: 'USER',
        content: message,
        tokens: Math.ceil(message.split(' ').length * 1.3),
        tenantId,
      });

      await AiMessageRepository.create({
        conversationId,
        userId,
        role: 'ASSISTANT',
        content: response.content,
        tokens: response.tokens,
        cost: response.cost,
        tenantId,
      });

      await AiConversationRepository.updateTokensAndCost(
        conversationId,
        tenantId,
        response.tokens,
        response.cost
      );

      await AiConversationRepository.incrementMessageCount(conversationId, tenantId);

      return {
        content: response.content,
        tokens: response.tokens,
        cost: response.cost,
      };
    } catch (error) {
      logger.error('Failed to chat', error);
      throw error;
    }
  }

  static async createConversation(
    userId: string,
    type: string,
    title: string,
    tenantId: string,
    clientId?: string,
    providerId?: string,
    provider?: string
  ) {
    try {
      const aiProvider = await AiProviderFactory.getAvailableProvider(provider);
      return await AiConversationRepository.create({
        userId,
        clientId,
        providerId,
        type,
        title,
        provider: aiProvider.name,
        model: aiProvider.models[0],
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to create conversation', error);
      throw error;
    }
  }

  static async getConversation(conversationId: string, tenantId: string) {
    try {
      return await AiConversationRepository.findById(conversationId, tenantId);
    } catch (error) {
      logger.error('Failed to get conversation', error);
      throw error;
    }
  }

  static async getUserConversations(userId: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await AiConversationRepository.findByUser(userId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get user conversations', error);
      throw error;
    }
  }

  static async generateInsight(
    clientId: string,
    providerId: string,
    insightType: string,
    title: string,
    description: string,
    tenantId: string,
    severity?: string,
    actionItems?: string[]
  ) {
    try {
      return await AiInsightRepository.create({
        clientId,
        providerId,
        insightType,
        title,
        description,
        severity: severity || 'INFO',
        confidence: 0.85,
        actionItems: actionItems || [],
        generatedAt: new Date(),
        isActive: true,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to generate insight', error);
      throw error;
    }
  }

  static async getClientInsights(clientId: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await AiInsightRepository.findByClient(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get client insights', error);
      throw error;
    }
  }

  static async generateRecommendation(
    clientId: string,
    providerId: string,
    recommendationType: string,
    targetId: string,
    targetType: string,
    title: string,
    description: string,
    tenantId: string,
    priority?: string,
    score?: number,
    reasons?: string[]
  ) {
    try {
      return await AiRecommendationRepository.create({
        clientId,
        providerId,
        recommendationType,
        targetId,
        targetType,
        title,
        description,
        priority: priority || 'MEDIUM',
        score: score || 75,
        reasons: reasons || [],
        generatedAt: new Date(),
        status: 'NEW',
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to generate recommendation', error);
      throw error;
    }
  }

  static async getClientRecommendations(clientId: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await AiRecommendationRepository.findByClient(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get client recommendations', error);
      throw error;
    }
  }

  static async markRecommendationViewed(recommendationId: string, tenantId: string) {
    try {
      return await AiRecommendationRepository.markViewed(recommendationId, tenantId);
    } catch (error) {
      logger.error('Failed to mark recommendation as viewed', error);
      throw error;
    }
  }

  static async updateRecommendationStatus(
    recommendationId: string,
    tenantId: string,
    status: string,
    feedback?: string
  ) {
    try {
      const data: any = { status, updatedAt: new Date() };
      if (feedback) data.feedback = feedback;
      if (status === 'IMPLEMENTED') data.actionTakenAt = new Date();

      return await AiRecommendationRepository.update(recommendationId, tenantId, data);
    } catch (error) {
      logger.error('Failed to update recommendation status', error);
      throw error;
    }
  }

  static async getPromptTemplate(slug: string, tenantId: string) {
    try {
      const template = await AiPromptTemplateRepository.findBySlug(slug, tenantId);
      if (template) {
        await AiPromptTemplateRepository.incrementUsage(template._id.toString(), tenantId);
      }
      return template;
    } catch (error) {
      logger.error('Failed to get prompt template', error);
      throw error;
    }
  }

  static async createFeedback(
    userId: string,
    feedbackType: string,
    rating: number,
    tenantId: string,
    conversationId?: string,
    recommendationId?: string,
    insightId?: string,
    comment?: string,
    result?: string
  ) {
    try {
      return await AiFeedbackRepository.create({
        userId,
        conversationId,
        recommendationId,
        insightId,
        feedbackType,
        rating,
        comment,
        result,
        followedRecommendation: !!result,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to create feedback', error);
      throw error;
    }
  }

  static async getFeedbackStats(tenantId: string) {
    try {
      return await AiFeedbackRepository.getFeedbackStats(tenantId);
    } catch (error) {
      logger.error('Failed to get feedback stats', error);
      throw error;
    }
  }

  static async getAvailableProviders() {
    try {
      const providers = AiProviderFactory.getProviders();
      return Array.from(providers.keys()).map(name => ({
        name,
        provider: providers.get(name),
      }));
    } catch (error) {
      logger.error('Failed to get available providers', error);
      throw error;
    }
  }

  static async switchProvider(providerId: string) {
    try {
      AiProviderFactory.setDefaultProvider(providerId);
      return { success: true, provider: providerId };
    } catch (error) {
      logger.error('Failed to switch provider', error);
      throw error;
    }
  }
}

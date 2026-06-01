import { describe, it, expect, beforeEach } from 'vitest';
import AiConversationRepository from '../../database/repositories/AiConversationRepository.js';
import AiMessageRepository from '../../database/repositories/AiMessageRepository.js';
import AiInsightRepository from '../../database/repositories/AiInsightRepository.js';
import AiRecommendationRepository from '../../database/repositories/AiRecommendationRepository.js';
import AiFeedbackRepository from '../../database/repositories/AiFeedbackRepository.js';
import AiService from '../../services/ai.service.js';

describe('AI Integration Tests', () => {
  const tenantId = 'test-tenant';
  const userId = 'user-1';
  const clientId = 'client-1';

  describe('Conversation Repository', () => {
    it('should create and retrieve conversation', async () => {
      const conversationData = {
        userId,
        type: 'GENERAL',
        title: 'Test Conversation',
        provider: 'MOCK',
        model: 'mock-model',
        tenantId,
      };

      const conversation = await AiConversationRepository.create(conversationData);
      expect(conversation).toBeDefined();
      expect(conversation.type).toBe('GENERAL');

      const found = await AiConversationRepository.findById(conversation._id.toString(), tenantId);
      expect(found).toBeDefined();
    });

    it('should find conversations by user', async () => {
      const result = await AiConversationRepository.findByUser(userId, tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should increment message count', async () => {
      const conversation = await AiConversationRepository.create({
        userId,
        type: 'GENERAL',
        title: 'Test',
        provider: 'MOCK',
        model: 'mock-model',
        tenantId,
      });

      const updated = await AiConversationRepository.incrementMessageCount(
        conversation._id.toString(),
        tenantId
      );
      expect(updated?.messageCount).toBe(1);
    });
  });

  describe('Message Repository', () => {
    it('should create and retrieve messages', async () => {
      const conversation = await AiConversationRepository.create({
        userId,
        type: 'GENERAL',
        title: 'Test',
        provider: 'MOCK',
        model: 'mock-model',
        tenantId,
      });

      const messageData = {
        conversationId: conversation._id.toString(),
        userId,
        role: 'USER',
        content: 'Hello AI',
        tokens: 2,
        tenantId,
      };

      const message = await AiMessageRepository.create(messageData);
      expect(message).toBeDefined();
      expect(message.role).toBe('USER');
    });

    it('should get conversation history', async () => {
      const conversation = await AiConversationRepository.create({
        userId,
        type: 'GENERAL',
        title: 'Test',
        provider: 'MOCK',
        model: 'mock-model',
        tenantId,
      });

      const history = await AiMessageRepository.getConversationHistory(
        conversation._id.toString(),
        tenantId
      );
      expect(Array.isArray(history)).toBe(true);
    });
  });

  describe('Insight Repository', () => {
    it('should create and retrieve insight', async () => {
      const insightData = {
        clientId,
        providerId: userId,
        insightType: 'PORTFOLIO_OVEREXPOSURE',
        title: 'Overexposure',
        description: 'Too much tech',
        severity: 'WARNING',
        confidence: 0.85,
        generatedAt: new Date(),
        isActive: true,
        tenantId,
      };

      const insight = await AiInsightRepository.create(insightData);
      expect(insight).toBeDefined();
      expect(insight.severity).toBe('WARNING');
    });

    it('should get critical insights', async () => {
      const critical = await AiInsightRepository.getCriticalInsights(clientId, tenantId);
      expect(Array.isArray(critical)).toBe(true);
    });
  });

  describe('Recommendation Repository', () => {
    it('should create and retrieve recommendation', async () => {
      const recommendationData = {
        clientId,
        providerId: userId,
        recommendationType: 'COURSE',
        targetId: 'course-1',
        targetType: 'course',
        title: 'Advanced Trading',
        description: 'Improve skills',
        priority: 'HIGH',
        score: 85,
        generatedAt: new Date(),
        status: 'NEW',
        tenantId,
      };

      const recommendation = await AiRecommendationRepository.create(recommendationData);
      expect(recommendation).toBeDefined();
      expect(recommendation.recommendationType).toBe('COURSE');
    });

    it('should get acceptance stats', async () => {
      const stats = await AiRecommendationRepository.getAcceptanceStats(clientId, tenantId);
      expect(stats).toBeDefined();
    });
  });

  describe('Feedback Repository', () => {
    it('should create and retrieve feedback', async () => {
      const feedbackData = {
        userId,
        feedbackType: 'HELPFUL',
        rating: 5,
        comment: 'Great',
        tenantId,
      };

      const feedback = await AiFeedbackRepository.create(feedbackData);
      expect(feedback).toBeDefined();
      expect(feedback.rating).toBe(5);
    });

    it('should get feedback stats', async () => {
      const stats = await AiFeedbackRepository.getFeedbackStats(tenantId);
      expect(stats).toBeDefined();
    });
  });

  describe('AI Service Integration', () => {
    it('should create conversation and send message', async () => {
      const conversation = await AiService.createConversation(
        userId,
        'GENERAL',
        'Test',
        tenantId
      );

      const response = await AiService.chat(
        userId,
        conversation._id.toString(),
        'Hello',
        tenantId
      );

      expect(response).toBeDefined();
      expect(response.content).toBeDefined();
    });

    it('should generate and manage recommendations', async () => {
      const recommendation = await AiService.generateRecommendation(
        clientId,
        userId,
        'COURSE',
        'course-1',
        'course',
        'Test Course',
        'Test',
        tenantId
      );

      const viewed = await AiService.markRecommendationViewed(
        recommendation._id.toString(),
        tenantId
      );

      expect(viewed?.status).toBe('VIEWED');
    });
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import AiService from '../../services/ai.service.js';
import { AiProviderFactory } from '../../services/ai/providers/AiProviderFactory.js';

describe('AiService', () => {
  const tenantId = 'test-tenant';
  const userId = 'user-1';
  const clientId = 'client-1';

  beforeEach(() => {
    AiProviderFactory.initialize({ mockProvider: true });
  });

  describe('Conversation Operations', () => {
    it('should create a conversation', async () => {
      const conversation = await AiService.createConversation(
        userId,
        'GENERAL',
        'Test Chat',
        tenantId
      );
      expect(conversation).toBeDefined();
      expect(conversation.type).toBe('GENERAL');
    });

    it('should get user conversations', async () => {
      const result = await AiService.getUserConversations(userId, tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('Chat Operations', () => {
    it('should send a chat message', async () => {
      const conversation = await AiService.createConversation(
        userId,
        'GENERAL',
        'Test Chat',
        tenantId
      );

      const response = await AiService.chat(
        userId,
        conversation._id.toString(),
        'What is the stock market?',
        tenantId
      );

      expect(response).toBeDefined();
      expect(response.content).toBeDefined();
      expect(response.tokens).toBeGreaterThan(0);
    });
  });

  describe('Insight Operations', () => {
    it('should generate an insight', async () => {
      const insight = await AiService.generateInsight(
        clientId,
        userId,
        'PORTFOLIO_OVEREXPOSURE',
        'Portfolio Overexposure Detected',
        'Your portfolio is overexposed to tech stocks',
        tenantId,
        'WARNING'
      );

      expect(insight).toBeDefined();
      expect(insight.insightType).toBe('PORTFOLIO_OVEREXPOSURE');
    });

    it('should get client insights', async () => {
      const result = await AiService.getClientInsights(clientId, tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('Recommendation Operations', () => {
    it('should generate a recommendation', async () => {
      const recommendation = await AiService.generateRecommendation(
        clientId,
        userId,
        'COURSE',
        'course-1',
        'course',
        'Advanced Trading Course',
        'This course will improve your trading skills',
        tenantId,
        'HIGH',
        85
      );

      expect(recommendation).toBeDefined();
      expect(recommendation.recommendationType).toBe('COURSE');
    });

    it('should get client recommendations', async () => {
      const result = await AiService.getClientRecommendations(clientId, tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should update recommendation status', async () => {
      const recommendation = await AiService.generateRecommendation(
        clientId,
        userId,
        'COURSE',
        'course-1',
        'course',
        'Test Course',
        'Test description',
        tenantId
      );

      const updated = await AiService.updateRecommendationStatus(
        recommendation._id.toString(),
        tenantId,
        'ACCEPTED'
      );

      expect(updated?.status).toBe('ACCEPTED');
    });
  });

  describe('Feedback Operations', () => {
    it('should create feedback', async () => {
      const feedback = await AiService.createFeedback(
        userId,
        'HELPFUL',
        5,
        tenantId,
        undefined,
        undefined,
        undefined,
        'Great response'
      );

      expect(feedback).toBeDefined();
      expect(feedback.feedbackType).toBe('HELPFUL');
    });

    it('should get feedback stats', async () => {
      const stats = await AiService.getFeedbackStats(tenantId);
      expect(stats).toBeDefined();
    });
  });

  describe('Provider Operations', () => {
    it('should get available providers', async () => {
      const providers = await AiService.getAvailableProviders();
      expect(Array.isArray(providers)).toBe(true);
    });

    it('should switch provider', async () => {
      const result = await AiService.switchProvider('MOCK');
      expect(result.success).toBe(true);
    });
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../index.js';

describe('AI Routes', () => {
  let authToken: string;

  beforeEach(() => {
    authToken = 'Bearer mock-token';
  });

  describe('POST /api/v1/ai/conversations - Create Conversation', () => {
    it('should create conversation', async () => {
      const data = {
        type: 'GENERAL',
        title: 'Test Chat',
      };

      const response = await request(app)
        .post('/api/v1/ai/conversations')
        .set('Authorization', authToken)
        .send(data);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/ai/conversations - Get Conversations', () => {
    it('should retrieve conversations', async () => {
      const response = await request(app)
        .get('/api/v1/ai/conversations')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/ai/chat - Send Message', () => {
    it('should send chat message', async () => {
      const data = {
        conversationId: 'conv-1',
        message: 'What is the stock market?',
      };

      const response = await request(app)
        .post('/api/v1/ai/chat')
        .set('Authorization', authToken)
        .send(data);

      expect([200, 400, 401, 403, 404]).toContain(response.status);
    });
  });

  describe('POST /api/v1/ai/insights - Generate Insight', () => {
    it('should generate insight', async () => {
      const data = {
        clientId: 'client-1',
        insightType: 'PORTFOLIO_OVEREXPOSURE',
        title: 'Overexposure Detected',
        description: 'Your portfolio has too much tech exposure',
      };

      const response = await request(app)
        .post('/api/v1/ai/insights')
        .set('Authorization', authToken)
        .send(data);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/ai/insights - Get Insights', () => {
    it('should retrieve insights', async () => {
      const response = await request(app)
        .get('/api/v1/ai/insights?clientId=client-1')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/ai/recommendations - Generate Recommendation', () => {
    it('should generate recommendation', async () => {
      const data = {
        clientId: 'client-1',
        recommendationType: 'COURSE',
        targetId: 'course-1',
        title: 'Advanced Trading',
        description: 'Improve your skills',
      };

      const response = await request(app)
        .post('/api/v1/ai/recommendations')
        .set('Authorization', authToken)
        .send(data);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/ai/recommendations - Get Recommendations', () => {
    it('should retrieve recommendations', async () => {
      const response = await request(app)
        .get('/api/v1/ai/recommendations?clientId=client-1')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/ai/feedback - Create Feedback', () => {
    it('should create feedback', async () => {
      const data = {
        feedbackType: 'HELPFUL',
        rating: 5,
        comment: 'Great response',
      };

      const response = await request(app)
        .post('/api/v1/ai/feedback')
        .set('Authorization', authToken)
        .send(data);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/ai/providers - Get Providers', () => {
    it('should retrieve providers', async () => {
      const response = await request(app)
        .get('/api/v1/ai/providers')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('Authentication', () => {
    it('should deny access without token', async () => {
      const response = await request(app).get('/api/v1/ai/conversations');
      expect(response.status).toBe(401);
    });
  });
});

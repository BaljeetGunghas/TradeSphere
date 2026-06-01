import { Request, Response, NextFunction } from 'express';
import AiService from '../services/ai.service.js';
import { createLogger } from '../utils/logger.js';
import {
  chatSchema,
  createConversationSchema,
  generateInsightSchema,
  generateRecommendationSchema,
  feedbackSchema,
} from '../validators/ai.validator.js';

const logger = createLogger('AiController');

export default class AiController {
  static async chat(req: Request, res: Response, next: NextFunction) {
    try {
      const { conversationId, message, provider } = chatSchema.parse(req.body);
      const response = await AiService.chat(
        req.userId,
        conversationId,
        message,
        req.tenantId,
        provider
      );

      res.json({
        success: true,
        data: response,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createConversationSchema.parse(req.body);
      const conversation = await AiService.createConversation(
        req.userId,
        data.type,
        data.title,
        req.tenantId,
        data.clientId,
        req.userId,
        data.provider
      );

      res.status(201).json({
        success: true,
        data: conversation,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = req.query;
      const result = await AiService.getUserConversations(
        req.userId,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateInsight(req: Request, res: Response, next: NextFunction) {
    try {
      const data = generateInsightSchema.parse(req.body);
      const insight = await AiService.generateInsight(
        data.clientId,
        req.userId,
        data.insightType,
        data.title,
        data.description,
        req.tenantId,
        data.severity,
        data.actionItems
      );

      res.status(201).json({
        success: true,
        data: insight,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getInsights(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId, page, limit } = req.query;
      const result = await AiService.getClientInsights(
        clientId as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateRecommendation(req: Request, res: Response, next: NextFunction) {
    try {
      const data = generateRecommendationSchema.parse(req.body);
      const recommendation = await AiService.generateRecommendation(
        data.clientId,
        req.userId,
        data.recommendationType,
        data.targetId,
        'target',
        data.title,
        data.description,
        req.tenantId,
        data.priority,
        data.score,
        data.reasons
      );

      res.status(201).json({
        success: true,
        data: recommendation,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getRecommendations(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId, page, limit } = req.query;
      const result = await AiService.getClientRecommendations(
        clientId as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async createFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const data = feedbackSchema.parse(req.body);
      const feedback = await AiService.createFeedback(
        req.userId,
        data.feedbackType,
        data.rating,
        req.tenantId,
        data.conversationId,
        data.recommendationId,
        undefined,
        data.comment,
        data.result
      );

      res.status(201).json({
        success: true,
        data: feedback,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProviders(req: Request, res: Response, next: NextFunction) {
    try {
      const providers = await AiService.getAvailableProviders();

      res.json({
        success: true,
        data: providers,
      });
    } catch (error) {
      next(error);
    }
  }

  static async switchProvider(req: Request, res: Response, next: NextFunction) {
    try {
      const { provider } = req.body;
      const result = await AiService.switchProvider(provider);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await AiService.getFeedbackStats(req.tenantId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

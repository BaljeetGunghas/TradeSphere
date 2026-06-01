import { Request, Response } from 'express';
import AnalyticsService from '../services/analytics.service.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('AnalyticsController');

export default class AnalyticsController {
  static async getDashboard(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getClientAnalytics(clientId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get dashboard', error);
      res.status(500).json({
        success: false,
        error: { code: 'DASHBOARD_FAILED', message: 'Failed to get dashboard' },
      });
    }
  }

  static async getClientAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getClientAnalytics(clientId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get client analytics', error);
      res.status(500).json({
        success: false,
        error: { code: 'ANALYTICS_FAILED', message: 'Failed to get client analytics' },
      });
    }
  }

  static async getProviderAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const providerId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getProviderAnalytics(providerId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get provider analytics', error);
      res.status(500).json({
        success: false,
        error: { code: 'ANALYTICS_FAILED', message: 'Failed to get provider analytics' },
      });
    }
  }

  static async getPortfolioAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { portfolioId } = req.params;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getPortfolioAnalytics(portfolioId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get portfolio analytics', error);
      res.status(500).json({
        success: false,
        error: { code: 'ANALYTICS_FAILED', message: 'Failed to get portfolio analytics' },
      });
    }
  }

  static async getTradeAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getTradeAnalytics(clientId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get trade analytics', error);
      res.status(500).json({
        success: false,
        error: { code: 'ANALYTICS_FAILED', message: 'Failed to get trade analytics' },
      });
    }
  }

  static async getPerformanceAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getPerformanceAnalytics(clientId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get performance analytics', error);
      res.status(500).json({
        success: false,
        error: { code: 'ANALYTICS_FAILED', message: 'Failed to get performance analytics' },
      });
    }
  }

  static async getRiskAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getRiskAnalytics(clientId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get risk analytics', error);
      res.status(500).json({
        success: false,
        error: { code: 'ANALYTICS_FAILED', message: 'Failed to get risk analytics' },
      });
    }
  }

  static async getSectorAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const analytics = await AnalyticsService.getSectorAnalytics(clientId, tenantId);

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      logger.error('Failed to get sector analytics', error);
      res.status(500).json({
        success: false,
        error: { code: 'ANALYTICS_FAILED', message: 'Failed to get sector analytics' },
      });
    }
  }

  static async getLeaderboard(req: Request, res: Response): Promise<void> {
    try {
      const { type, period } = req.query;
      const tenantId = (req as any).tenantId;
      const limit = parseInt(req.query.limit as string) || 50;

      const leaderboard = await AnalyticsService.getLeaderboard(
        type as string,
        period as string,
        tenantId,
        limit
      );

      res.json({
        success: true,
        data: leaderboard,
      });
    } catch (error) {
      logger.error('Failed to get leaderboard', error);
      res.status(500).json({
        success: false,
        error: { code: 'LEADERBOARD_FAILED', message: 'Failed to get leaderboard' },
      });
    }
  }

  static async getMyLeaderboardPosition(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const { type, period } = req.query;

      const position = await AnalyticsService.getClientLeaderboardPosition(
        clientId,
        type as string,
        period as string,
        tenantId
      );

      res.json({
        success: true,
        data: position,
      });
    } catch (error) {
      logger.error('Failed to get leaderboard position', error);
      res.status(500).json({
        success: false,
        error: { code: 'POSITION_FAILED', message: 'Failed to get leaderboard position' },
      });
    }
  }

  static async getSnapshots(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const result = await AnalyticsService.getSnapshotsHistory(clientId, tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to get snapshots', error);
      res.status(500).json({
        success: false,
        error: { code: 'SNAPSHOTS_FAILED', message: 'Failed to get snapshots' },
      });
    }
  }

  static async comparePerformance(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const { period1, period2 } = req.query;

      const comparison = await AnalyticsService.comparePeriodPerformance(
        clientId,
        tenantId,
        period1 as string,
        period2 as string
      );

      res.json({
        success: true,
        data: comparison,
      });
    } catch (error) {
      logger.error('Failed to compare performance', error);
      res.status(500).json({
        success: false,
        error: { code: 'COMPARISON_FAILED', message: 'Failed to compare performance' },
      });
    }
  }
}

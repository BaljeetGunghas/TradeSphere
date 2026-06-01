import { Request, Response } from 'express';
import PortfolioService from '../services/portfolio.service.js';
import PnLService from '../services/pnl.service.js';
import RiskService from '../services/risk.service.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('PortfolioController');

export default class PortfolioController {
  static async getPortfolio(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const portfolio = await PortfolioService.getClientPortfolio(clientId, tenantId);
      if (!portfolio) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Portfolio not found' },
        });
        return;
      }

      res.json({
        success: true,
        data: portfolio,
      });
    } catch (error) {
      logger.error('Failed to get portfolio', error);
      res.status(500).json({
        success: false,
        error: { code: 'GET_FAILED', message: 'Failed to get portfolio' },
      });
    }
  }

  static async getPortfolioSummary(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const portfolio = await PortfolioService.getClientPortfolio(clientId, tenantId);
      if (!portfolio) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Portfolio not found' },
        });
        return;
      }

      const summary = await PortfolioService.getPortfolioSummary(portfolio._id, tenantId);

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      logger.error('Failed to get portfolio summary', error);
      res.status(500).json({
        success: false,
        error: { code: 'SUMMARY_FAILED', message: 'Failed to get portfolio summary' },
      });
    }
  }

  static async getPortfolioPerformance(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const portfolio = await PortfolioService.getClientPortfolio(clientId, tenantId);
      if (!portfolio) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Portfolio not found' },
        });
        return;
      }

      const performance = await PortfolioService.getPortfolioPerformance(portfolio._id, tenantId);

      res.json({
        success: true,
        data: performance,
      });
    } catch (error) {
      logger.error('Failed to get portfolio performance', error);
      res.status(500).json({
        success: false,
        error: { code: 'PERFORMANCE_FAILED', message: 'Failed to get portfolio performance' },
      });
    }
  }

  static async getPortfolioAllocation(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const portfolio = await PortfolioService.getClientPortfolio(clientId, tenantId);
      if (!portfolio) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Portfolio not found' },
        });
        return;
      }

      const allocation = await PortfolioService.getPortfolioAllocation(portfolio._id, tenantId);

      res.json({
        success: true,
        data: allocation,
      });
    } catch (error) {
      logger.error('Failed to get portfolio allocation', error);
      res.status(500).json({
        success: false,
        error: { code: 'ALLOCATION_FAILED', message: 'Failed to get portfolio allocation' },
      });
    }
  }

  static async getPortfolioHistory(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const days = parseInt(req.query.days as string) || 30;

      const portfolio = await PortfolioService.getClientPortfolio(clientId, tenantId);
      if (!portfolio) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Portfolio not found' },
        });
        return;
      }

      const history = await PortfolioService.getPortfolioHistory(portfolio._id, tenantId, days);

      res.json({
        success: true,
        data: history,
      });
    } catch (error) {
      logger.error('Failed to get portfolio history', error);
      res.status(500).json({
        success: false,
        error: { code: 'HISTORY_FAILED', message: 'Failed to get portfolio history' },
      });
    }
  }

  static async getPnLSummary(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const summary = await PnLService.getPnLSummary(clientId, tenantId);

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      logger.error('Failed to get PnL summary', error);
      res.status(500).json({
        success: false,
        error: { code: 'PNL_FAILED', message: 'Failed to get PnL summary' },
      });
    }
  }

  static async getPnLHistory(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const result = await PnLService.getPnLHistory(clientId, tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to get PnL history', error);
      res.status(500).json({
        success: false,
        error: { code: 'HISTORY_FAILED', message: 'Failed to get PnL history' },
      });
    }
  }

  static async getRiskSummary(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const portfolio = await PortfolioService.getClientPortfolio(clientId, tenantId);
      if (!portfolio) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Portfolio not found' },
        });
        return;
      }

      const riskSummary = await RiskService.getRiskSummary(portfolio._id, tenantId);

      res.json({
        success: true,
        data: riskSummary,
      });
    } catch (error) {
      logger.error('Failed to get risk summary', error);
      res.status(500).json({
        success: false,
        error: { code: 'RISK_FAILED', message: 'Failed to get risk summary' },
      });
    }
  }

  static async getRiskAlerts(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const alerts = await RiskService.getRiskAlerts(clientId, tenantId);

      res.json({
        success: true,
        data: alerts,
      });
    } catch (error) {
      logger.error('Failed to get risk alerts', error);
      res.status(500).json({
        success: false,
        error: { code: 'ALERTS_FAILED', message: 'Failed to get risk alerts' },
      });
    }
  }

  static async updatePortfolioMetrics(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const portfolio = await PortfolioService.getClientPortfolio(clientId, tenantId);
      if (!portfolio) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Portfolio not found' },
        });
        return;
      }

      const updated = await PortfolioService.updatePortfolioMetrics(portfolio._id, tenantId);

      res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      logger.error('Failed to update portfolio metrics', error);
      res.status(500).json({
        success: false,
        error: { code: 'UPDATE_FAILED', message: 'Failed to update portfolio metrics' },
      });
    }
  }
}

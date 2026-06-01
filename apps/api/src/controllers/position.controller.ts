import { Request, Response } from 'express';
import PositionService from '../services/position.service.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('PositionController');

export default class PositionController {
  static async getPosition(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const position = await PositionService.getPosition(id, tenantId);
      if (!position) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Position not found' },
        });
        return;
      }

      res.json({
        success: true,
        data: position,
      });
    } catch (error) {
      logger.error('Failed to get position', error);
      res.status(500).json({
        success: false,
        error: { code: 'GET_FAILED', message: 'Failed to get position' },
      });
    }
  }

  static async listOpenPositions(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const result = await PositionService.listOpenPositions(clientId, tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to list open positions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to list open positions' },
      });
    }
  }

  static async getAllPositions(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const positions = await PositionService.getAllPositions(clientId, tenantId);

      res.json({
        success: true,
        data: positions,
      });
    } catch (error) {
      logger.error('Failed to get all positions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get all positions' },
      });
    }
  }

  static async getIntradayPositions(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const positions = await PositionService.getIntradayPositions(clientId, tenantId);

      res.json({
        success: true,
        data: positions,
      });
    } catch (error) {
      logger.error('Failed to get intraday positions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get intraday positions' },
      });
    }
  }

  static async getDeliveryPositions(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const positions = await PositionService.getDeliveryPositions(clientId, tenantId);

      res.json({
        success: true,
        data: positions,
      });
    } catch (error) {
      logger.error('Failed to get delivery positions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get delivery positions' },
      });
    }
  }

  static async getPositionSummary(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const summary = await PositionService.getPositionSummary(clientId, tenantId);

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      logger.error('Failed to get position summary', error);
      res.status(500).json({
        success: false,
        error: { code: 'SUMMARY_FAILED', message: 'Failed to get position summary' },
      });
    }
  }

  static async getPnlSummary(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const summary = await PositionService.getPnlSummary(clientId, tenantId);

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      logger.error('Failed to get PnL summary', error);
      res.status(500).json({
        success: false,
        error: { code: 'SUMMARY_FAILED', message: 'Failed to get PnL summary' },
      });
    }
  }

  static async getTopGainers(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const limit = parseInt(req.query.limit as string) || 10;

      const positions = await PositionService.getTopGainers(clientId, tenantId, limit);

      res.json({
        success: true,
        data: positions,
      });
    } catch (error) {
      logger.error('Failed to get top gainers', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get top gainers' },
      });
    }
  }

  static async getTopLosers(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const limit = parseInt(req.query.limit as string) || 10;

      const positions = await PositionService.getTopLosers(clientId, tenantId, limit);

      res.json({
        success: true,
        data: positions,
      });
    } catch (error) {
      logger.error('Failed to get top losers', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get top losers' },
      });
    }
  }

  static async getClosedPositions(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const positions = await PositionService.getClosedPositions(clientId, tenantId);

      res.json({
        success: true,
        data: positions,
      });
    } catch (error) {
      logger.error('Failed to get closed positions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get closed positions' },
      });
    }
  }
}

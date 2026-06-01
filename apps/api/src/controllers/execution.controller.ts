import { Request, Response } from 'express';
import ExecutionService from '../services/execution.service.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('ExecutionController');

export default class ExecutionController {
  static async getExecution(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const execution = await ExecutionService.getExecution(id, tenantId);
      if (!execution) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Execution not found' },
        });
        return;
      }

      res.json({
        success: true,
        data: execution,
      });
    } catch (error) {
      logger.error('Failed to get execution', error);
      res.status(500).json({
        success: false,
        error: { code: 'GET_FAILED', message: 'Failed to get execution' },
      });
    }
  }

  static async listExecutions(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const result = await ExecutionService.listExecutions(clientId, tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to list executions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to list executions' },
      });
    }
  }

  static async getOrderExecutions(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;
      const tenantId = (req as any).tenantId;

      const executions = await ExecutionService.getOrderExecutions(orderId, tenantId);

      res.json({
        success: true,
        data: executions,
      });
    } catch (error) {
      logger.error('Failed to get order executions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get order executions' },
      });
    }
  }

  static async executeOrder(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;
      const { executionPrice, quantity, executionMode, brokerTradeId, commission } = req.body;
      const tenantId = (req as any).tenantId;

      const result = await ExecutionService.executeOrder(orderId, tenantId, {
        executionPrice,
        quantity,
        executionMode: executionMode || 'MANUAL',
        brokerTradeId,
        commission,
      });

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      logger.error('Failed to execute order', error);
      res.status(error.message.includes('not found') ? 404 : 500).json({
        success: false,
        error: { code: 'EXECUTION_FAILED', message: error.message || 'Failed to execute order' },
      });
    }
  }

  static async markExecutionSuccessful(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { brokerData } = req.body;
      const tenantId = (req as any).tenantId;

      const execution = await ExecutionService.markExecutionSuccessful(id, tenantId, brokerData);

      res.json({
        success: true,
        data: execution,
      });
    } catch (error) {
      logger.error('Failed to mark execution successful', error);
      res.status(500).json({
        success: false,
        error: { code: 'UPDATE_FAILED', message: 'Failed to mark execution successful' },
      });
    }
  }

  static async markExecutionFailed(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const tenantId = (req as any).tenantId;

      const execution = await ExecutionService.markExecutionFailed(id, tenantId, reason);

      res.json({
        success: true,
        data: execution,
      });
    } catch (error) {
      logger.error('Failed to mark execution failed', error);
      res.status(500).json({
        success: false,
        error: { code: 'UPDATE_FAILED', message: 'Failed to mark execution failed' },
      });
    }
  }

  static async getTodayExecutions(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const executions = await ExecutionService.getTodayExecutions(clientId, tenantId);

      res.json({
        success: true,
        data: executions,
      });
    } catch (error) {
      logger.error('Failed to get today executions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get today executions' },
      });
    }
  }

  static async getExecutionStats(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const stats = await ExecutionService.getExecutionStats(clientId, tenantId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Failed to get execution stats', error);
      res.status(500).json({
        success: false,
        error: { code: 'STATS_FAILED', message: 'Failed to get execution stats' },
      });
    }
  }

  static async getFailedExecutions(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = (req as any).tenantId;

      const executions = await ExecutionService.getFailedExecutions(tenantId);

      res.json({
        success: true,
        data: executions,
      });
    } catch (error) {
      logger.error('Failed to get failed executions', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get failed executions' },
      });
    }
  }

  static async retryFailedExecution(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const execution = await ExecutionService.retryFailedExecution(id, tenantId);

      res.json({
        success: true,
        data: execution,
      });
    } catch (error: any) {
      logger.error('Failed to retry execution', error);
      res.status(error.message.includes('only retry') ? 400 : 500).json({
        success: false,
        error: { code: 'RETRY_FAILED', message: error.message || 'Failed to retry execution' },
      });
    }
  }

  static async getExecutionsInRange(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const { startDate, endDate } = req.query;

      const executions = await ExecutionService.getExecutionsInRange(
        clientId,
        tenantId,
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json({
        success: true,
        data: executions,
      });
    } catch (error) {
      logger.error('Failed to get executions in range', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get executions' },
      });
    }
  }

  static async bulkExecuteOrders(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const { executionDataList } = req.body;

      const results = await ExecutionService.bulkExecuteOrders(clientId, tenantId, executionDataList);

      res.json({
        success: true,
        data: results,
      });
    } catch (error) {
      logger.error('Failed to bulk execute orders', error);
      res.status(500).json({
        success: false,
        error: { code: 'BULK_FAILED', message: 'Failed to bulk execute orders' },
      });
    }
  }
}

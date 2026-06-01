import { Request, Response } from 'express';
import OrderService from '../services/order.service.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('OrderController');

export default class OrderController {
  static async createOrder(req: Request, res: Response): Promise<void> {
    try {
      const { symbol, exchange, orderType, side, quantity, price, stopPrice, expiryDate } = req.body;
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const order = await OrderService.createOrder({
        clientId,
        symbol,
        exchange,
        orderType,
        side,
        quantity,
        price,
        stopPrice,
        expiryDate,
        tenantId,
      });

      res.status(201).json({
        success: true,
        data: order,
      });
    } catch (error) {
      logger.error('Failed to create order', error);
      res.status(500).json({
        success: false,
        error: { code: 'CREATE_FAILED', message: 'Failed to create order' },
      });
    }
  }

  static async getOrder(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const order = await OrderService.getOrder(id, tenantId);
      if (!order) {
        res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Order not found' },
        });
        return;
      }

      res.json({
        success: true,
        data: order,
      });
    } catch (error) {
      logger.error('Failed to get order', error);
      res.status(500).json({
        success: false,
        error: { code: 'GET_FAILED', message: 'Failed to get order' },
      });
    }
  }

  static async listOrders(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;

      const result = await OrderService.listOrdersByClient(clientId, tenantId, page, limit);

      res.json({
        success: true,
        data: result.data,
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      logger.error('Failed to list orders', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to list orders' },
      });
    }
  }

  static async getActiveOrders(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const orders = await OrderService.getActiveOrders(clientId, tenantId);

      res.json({
        success: true,
        data: orders,
      });
    } catch (error) {
      logger.error('Failed to get active orders', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get active orders' },
      });
    }
  }

  static async cancelOrder(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const order = await OrderService.cancelOrder(id, tenantId);

      res.json({
        success: true,
        data: order,
      });
    } catch (error: any) {
      logger.error('Failed to cancel order', error);
      res.status(error.message.includes('Cannot cancel') ? 400 : 500).json({
        success: false,
        error: { code: 'CANCEL_FAILED', message: error.message || 'Failed to cancel order' },
      });
    }
  }

  static async getOrderStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tenantId = (req as any).tenantId;

      const status = await OrderService.getOrderStatus(id, tenantId);

      res.json({
        success: true,
        data: status,
      });
    } catch (error) {
      logger.error('Failed to get order status', error);
      res.status(500).json({
        success: false,
        error: { code: 'STATUS_FAILED', message: 'Failed to get order status' },
      });
    }
  }

  static async getOrderSummary(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const summary = await OrderService.getOrderSummary(clientId, tenantId);

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      logger.error('Failed to get order summary', error);
      res.status(500).json({
        success: false,
        error: { code: 'SUMMARY_FAILED', message: 'Failed to get order summary' },
      });
    }
  }

  static async getTradeSummary(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const summary = await OrderService.getTradeSummary(clientId, tenantId);

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      logger.error('Failed to get trade summary', error);
      res.status(500).json({
        success: false,
        error: { code: 'SUMMARY_FAILED', message: 'Failed to get trade summary' },
      });
    }
  }

  static async getTodayTrades(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const trades = await OrderService.getTodayTrades(clientId, tenantId);

      res.json({
        success: true,
        data: trades,
      });
    } catch (error) {
      logger.error('Failed to get today trades', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get today trades' },
      });
    }
  }

  static async createBracketOrder(req: Request, res: Response): Promise<void> {
    try {
      const { parentOrder, childOrders } = req.body;
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;

      const result = await OrderService.createBracketOrder(
        { ...parentOrder, clientId, tenantId },
        childOrders.map((co: any) => ({ ...co, clientId, tenantId })),
        tenantId
      );

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Failed to create bracket order', error);
      res.status(500).json({
        success: false,
        error: { code: 'CREATE_FAILED', message: 'Failed to create bracket order' },
      });
    }
  }

  static async getOrdersInRange(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const { startDate, endDate } = req.query;

      const orders = await OrderService.getOrdersInRange(
        clientId,
        tenantId,
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json({
        success: true,
        data: orders,
      });
    } catch (error) {
      logger.error('Failed to get orders in range', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get orders' },
      });
    }
  }

  static async getTradesInRange(req: Request, res: Response): Promise<void> {
    try {
      const clientId = (req as any).user?.id;
      const tenantId = (req as any).tenantId;
      const { startDate, endDate } = req.query;

      const trades = await OrderService.getTradesInRange(
        clientId,
        tenantId,
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json({
        success: true,
        data: trades,
      });
    } catch (error) {
      logger.error('Failed to get trades in range', error);
      res.status(500).json({
        success: false,
        error: { code: 'LIST_FAILED', message: 'Failed to get trades' },
      });
    }
  }
}

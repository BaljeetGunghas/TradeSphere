import { v4 as uuidv4 } from 'uuid';
import OrderRepository from '../database/repositories/OrderRepository.js';
import TradeRepository from '../database/repositories/TradeRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('OrderService');

export default class OrderService {
  static async createOrder(data: any): Promise<any> {
    try {
      const order = await OrderRepository.create({
        ...data,
        _id: uuidv4(),
        status: 'PENDING',
        filledQuantity: 0,
        averageExecutionPrice: 0,
        totalValue: 0,
        commission: 0,
      });
      return order;
    } catch (error) {
      logger.error('Failed to create order', error);
      throw error;
    }
  }

  static async getOrder(id: string, tenantId: string): Promise<any> {
    try {
      return await OrderRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get order', error);
      throw error;
    }
  }

  static async listOrdersByClient(clientId: string, tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await OrderRepository.findByClientId(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list orders', error);
      throw error;
    }
  }

  static async getActiveOrders(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await OrderRepository.findActiveByClient(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get active orders', error);
      throw error;
    }
  }

  static async updateOrder(id: string, tenantId: string, data: any): Promise<any> {
    try {
      return await OrderRepository.update(id, tenantId, data);
    } catch (error) {
      logger.error('Failed to update order', error);
      throw error;
    }
  }

  static async cancelOrder(id: string, tenantId: string): Promise<any> {
    try {
      const order = await OrderRepository.findById(id, tenantId);
      if (!order) throw new Error('Order not found');

      if (!['PENDING', 'ACCEPTED', 'PARTIALLY_FILLED'].includes(order.status)) {
        throw new Error(`Cannot cancel order with status ${order.status}`);
      }

      return await OrderRepository.updateStatus(id, tenantId, 'CANCELLED');
    } catch (error) {
      logger.error('Failed to cancel order', error);
      throw error;
    }
  }

  static async rejectOrder(id: string, tenantId: string, reason: string): Promise<any> {
    try {
      return await OrderRepository.update(id, tenantId, {
        status: 'REJECTED',
        comments: reason,
      });
    } catch (error) {
      logger.error('Failed to reject order', error);
      throw error;
    }
  }

  static async acceptOrder(id: string, tenantId: string, brokerRef?: string): Promise<any> {
    try {
      return await OrderRepository.update(id, tenantId, {
        status: 'ACCEPTED',
        brokerReference: brokerRef,
      });
    } catch (error) {
      logger.error('Failed to accept order', error);
      throw error;
    }
  }

  static async executeOrder(id: string, tenantId: string, executionPrice: number, quantity: number, brokerTradeId?: string): Promise<any> {
    try {
      const order = await OrderRepository.findById(id, tenantId);
      if (!order) throw new Error('Order not found');

      const filledQty = order.filledQuantity + quantity;
      const totalValue = (order.totalValue || 0) + (quantity * executionPrice);
      const avgPrice = totalValue / filledQty;

      const updatedOrder = await OrderRepository.updateFill(id, tenantId, filledQty, avgPrice);

      const trade = await TradeRepository.create({
        _id: uuidv4(),
        orderId: id,
        clientId: order.clientId,
        symbol: order.symbol,
        exchange: order.exchange,
        side: order.side,
        quantity,
        executionPrice,
        totalValue: quantity * executionPrice,
        commission: 0,
        executedAt: new Date(),
        brokerTradeId,
        tenantId,
      });

      return { order: updatedOrder, trade };
    } catch (error) {
      logger.error('Failed to execute order', error);
      throw error;
    }
  }

  static async partialExecuteOrder(id: string, tenantId: string, executionPrice: number, quantity: number): Promise<any> {
    try {
      return await this.executeOrder(id, tenantId, executionPrice, quantity);
    } catch (error) {
      logger.error('Failed to partially execute order', error);
      throw error;
    }
  }

  static async expireOrder(id: string, tenantId: string): Promise<any> {
    try {
      const order = await OrderRepository.findById(id, tenantId);
      if (!order) throw new Error('Order not found');

      if (!['PENDING', 'ACCEPTED', 'PARTIALLY_FILLED'].includes(order.status)) {
        throw new Error(`Cannot expire order with status ${order.status}`);
      }

      return await OrderRepository.updateStatus(id, tenantId, 'EXPIRED');
    } catch (error) {
      logger.error('Failed to expire order', error);
      throw error;
    }
  }

  static async processExpiredOrders(tenantId: string): Promise<number> {
    try {
      const expiredOrders = await OrderRepository.findExpiredOrders(tenantId);
      let processedCount = 0;

      for (const order of expiredOrders) {
        try {
          await this.expireOrder(order._id, tenantId);
          processedCount++;
        } catch (error) {
          logger.error(`Failed to expire order ${order._id}`, error);
        }
      }

      return processedCount;
    } catch (error) {
      logger.error('Failed to process expired orders', error);
      throw error;
    }
  }

  static async getOrderStatus(id: string, tenantId: string): Promise<any> {
    try {
      const order = await OrderRepository.findById(id, tenantId);
      if (!order) throw new Error('Order not found');

      return {
        orderId: order._id,
        status: order.status,
        quantity: order.quantity,
        filledQuantity: order.filledQuantity,
        averageExecutionPrice: order.averageExecutionPrice,
        totalValue: order.totalValue,
        commission: order.commission,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      };
    } catch (error) {
      logger.error('Failed to get order status', error);
      throw error;
    }
  }

  static async getOrderSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const counts = await OrderRepository.countByStatus(clientId, tenantId);
      const today = await OrderRepository.findTodayOrders(clientId, tenantId);

      return {
        pending: counts['PENDING'] || 0,
        accepted: counts['ACCEPTED'] || 0,
        executed: counts['EXECUTED'] || 0,
        partiallyFilled: counts['PARTIALLY_FILLED'] || 0,
        cancelled: counts['CANCELLED'] || 0,
        rejected: counts['REJECTED'] || 0,
        expired: counts['EXPIRED'] || 0,
        todayOrders: today.length,
        totalOrders: Object.values(counts).reduce((a, b) => a + (b as number), 0),
      };
    } catch (error) {
      logger.error('Failed to get order summary', error);
      throw error;
    }
  }

  static async getTradeSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      return await TradeRepository.getTradeSummary(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get trade summary', error);
      throw error;
    }
  }

  static async getOrdersBySymbol(symbol: string, exchange: string, tenantId: string): Promise<any[]> {
    try {
      return await OrderRepository.findBySymbol(symbol, exchange, tenantId);
    } catch (error) {
      logger.error('Failed to get orders by symbol', error);
      throw error;
    }
  }

  static async getOrdersInRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<any[]> {
    try {
      return await OrderRepository.findOrdersInRange(clientId, tenantId, startDate, endDate);
    } catch (error) {
      logger.error('Failed to get orders in range', error);
      throw error;
    }
  }

  static async getTradesInRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<any[]> {
    try {
      return await TradeRepository.findTradesInRange(clientId, tenantId, startDate, endDate);
    } catch (error) {
      logger.error('Failed to get trades in range', error);
      throw error;
    }
  }

  static async createBracketOrder(parentOrderData: any, childOrders: any[], tenantId: string): Promise<any> {
    try {
      const parentOrder = await OrderRepository.create({
        ...parentOrderData,
        _id: uuidv4(),
        status: 'PENDING',
        filledQuantity: 0,
      });

      const children = await Promise.all(
        childOrders.map(child =>
          OrderRepository.create({
            ...child,
            _id: uuidv4(),
            parentOrderId: parentOrder._id,
            tenantId,
            status: 'PENDING',
          })
        )
      );

      await OrderRepository.update(parentOrder._id, tenantId, {
        childOrderIds: children.map(c => c._id),
      });

      return { parentOrder, childOrders: children };
    } catch (error) {
      logger.error('Failed to create bracket order', error);
      throw error;
    }
  }

  static async getBracketOrders(parentOrderId: string, tenantId: string): Promise<any[]> {
    try {
      return await OrderRepository.findParentOrders(parentOrderId, tenantId);
    } catch (error) {
      logger.error('Failed to get bracket orders', error);
      throw error;
    }
  }

  static async getTodayTrades(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await TradeRepository.findTodayTrades(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get today trades', error);
      throw error;
    }
  }

  static async getTradesBySymbol(symbol: string, exchange: string, clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await TradeRepository.findBySymbol(symbol, exchange, clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get trades by symbol', error);
      throw error;
    }
  }
}

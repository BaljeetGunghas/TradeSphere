import { v4 as uuidv4 } from 'uuid';
import ExecutionRepository from '../database/repositories/ExecutionRepository.js';
import OrderRepository from '../database/repositories/OrderRepository.js';
import TradeRepository from '../database/repositories/TradeRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('ExecutionService');

export default class ExecutionService {
  static async createExecution(data: any): Promise<any> {
    try {
      const execution = await ExecutionRepository.create({
        ...data,
        _id: uuidv4(),
        executionStatus: 'PENDING',
      });
      return execution;
    } catch (error) {
      logger.error('Failed to create execution', error);
      throw error;
    }
  }

  static async getExecution(id: string, tenantId: string): Promise<any> {
    try {
      return await ExecutionRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get execution', error);
      throw error;
    }
  }

  static async listExecutions(clientId: string, tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await ExecutionRepository.findByClientId(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list executions', error);
      throw error;
    }
  }

  static async getOrderExecutions(orderId: string, tenantId: string): Promise<any[]> {
    try {
      return await ExecutionRepository.findByOrderId(orderId, tenantId);
    } catch (error) {
      logger.error('Failed to get order executions', error);
      throw error;
    }
  }

  static async executeOrder(orderId: string, tenantId: string, executionData: any): Promise<any> {
    try {
      const order = await OrderRepository.findById(orderId, tenantId);
      if (!order) throw new Error('Order not found');

      const execution = await ExecutionRepository.create({
        _id: uuidv4(),
        orderId,
        tradeId: uuidv4(),
        clientId: order.clientId,
        symbol: order.symbol,
        exchange: order.exchange,
        side: order.side,
        quantity: executionData.quantity,
        executionPrice: executionData.executionPrice,
        executedAt: new Date(),
        executionMode: executionData.executionMode || 'MANUAL',
        executionStatus: 'SUCCESSFUL',
        brokerExecution: executionData.brokerExecution,
        metadata: executionData.metadata,
        tenantId,
      });

      const trade = await TradeRepository.create({
        _id: execution.tradeId,
        orderId,
        clientId: order.clientId,
        symbol: order.symbol,
        exchange: order.exchange,
        side: order.side,
        quantity: executionData.quantity,
        executionPrice: executionData.executionPrice,
        totalValue: executionData.quantity * executionData.executionPrice,
        commission: executionData.commission || 0,
        executedAt: execution.executedAt,
        brokerTradeId: executionData.brokerTradeId,
        tenantId,
      });

      const filledQty = order.filledQuantity + executionData.quantity;
      const avgPrice = (order.totalValue + trade.totalValue) / filledQty;

      await OrderRepository.updateFill(orderId, tenantId, filledQty, avgPrice);

      return { execution, trade };
    } catch (error) {
      logger.error('Failed to execute order', error);
      throw error;
    }
  }

  static async markExecutionSuccessful(executionId: string, tenantId: string, brokerData?: any): Promise<any> {
    try {
      const execution = await ExecutionRepository.findById(executionId, tenantId);
      if (!execution) throw new Error('Execution not found');

      return await ExecutionRepository.update(executionId, tenantId, {
        executionStatus: 'SUCCESSFUL',
        brokerExecution: brokerData,
      });
    } catch (error) {
      logger.error('Failed to mark execution successful', error);
      throw error;
    }
  }

  static async markExecutionFailed(executionId: string, tenantId: string, reason: string): Promise<any> {
    try {
      const execution = await ExecutionRepository.findById(executionId, tenantId);
      if (!execution) throw new Error('Execution not found');

      return await ExecutionRepository.update(executionId, tenantId, {
        executionStatus: 'FAILED',
        metadata: { failureReason: reason },
      });
    } catch (error) {
      logger.error('Failed to mark execution failed', error);
      throw error;
    }
  }

  static async markExecutionPartial(executionId: string, tenantId: string): Promise<any> {
    try {
      return await ExecutionRepository.updateStatus(executionId, tenantId, 'PARTIAL');
    } catch (error) {
      logger.error('Failed to mark execution partial', error);
      throw error;
    }
  }

  static async getTodayExecutions(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await ExecutionRepository.findTodayExecutions(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get today executions', error);
      throw error;
    }
  }

  static async getExecutionsInRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<any[]> {
    try {
      return await ExecutionRepository.findExecutionsInRange(clientId, tenantId, startDate, endDate);
    } catch (error) {
      logger.error('Failed to get executions in range', error);
      throw error;
    }
  }

  static async getExecutionStats(clientId: string, tenantId: string): Promise<any> {
    try {
      return await ExecutionRepository.getExecutionStats(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get execution stats', error);
      throw error;
    }
  }

  static async getFailedExecutions(tenantId: string): Promise<any[]> {
    try {
      return await ExecutionRepository.findFailedExecutions(tenantId);
    } catch (error) {
      logger.error('Failed to get failed executions', error);
      throw error;
    }
  }

  static async retryFailedExecution(executionId: string, tenantId: string): Promise<any> {
    try {
      const execution = await ExecutionRepository.findById(executionId, tenantId);
      if (!execution) throw new Error('Execution not found');

      if (execution.executionStatus !== 'FAILED') {
        throw new Error('Can only retry failed executions');
      }

      return await ExecutionRepository.update(executionId, tenantId, {
        executionStatus: 'PENDING',
      });
    } catch (error) {
      logger.error('Failed to retry execution', error);
      throw error;
    }
  }

  static async getExecutionsByMode(clientId: string, tenantId: string, mode: 'MANUAL' | 'AUTOMATED' | 'ALGO'): Promise<any[]> {
    try {
      return await ExecutionRepository.findByExecutionMode(mode, clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get executions by mode', error);
      throw error;
    }
  }

  static async bulkExecuteOrders(clientId: string, tenantId: string, executionDataList: any[]): Promise<any> {
    try {
      const results = [];

      for (const executionData of executionDataList) {
        try {
          const result = await this.executeOrder(executionData.orderId, tenantId, executionData);
          results.push({ success: true, data: result });
        } catch (error) {
          results.push({ success: false, error: (error as Error).message });
        }
      }

      return results;
    } catch (error) {
      logger.error('Failed to bulk execute orders', error);
      throw error;
    }
  }

  static async replayExecutions(startDate: Date, endDate: Date, tenantId: string): Promise<any[]> {
    try {
      const result = await ExecutionRepository.findExecutionsInRange('', tenantId, startDate, endDate);
      return result;
    } catch (error) {
      logger.error('Failed to replay executions', error);
      throw error;
    }
  }
}

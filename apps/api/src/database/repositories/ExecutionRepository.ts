import Execution, { IExecution } from '../models/Execution.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ExecutionRepository');

export default class ExecutionRepository {
  static async create(data: Partial<IExecution>): Promise<IExecution> {
    try {
      return await Execution.create(data);
    } catch (error) {
      logger.error('Failed to create execution', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IExecution | null> {
    try {
      return await Execution.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find execution', error);
      throw error;
    }
  }

  static async findByOrderId(orderId: string, tenantId: string): Promise<IExecution[]> {
    try {
      return await Execution.find({ orderId, tenantId, deletedAt: null }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find executions by order', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IExecution[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Execution.find({ clientId, tenantId, deletedAt: null })
          .sort({ executedAt: -1 })
          .skip(skip)
          .limit(limit),
        Execution.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find executions by client', error);
      throw error;
    }
  }

  static async findByExecutionStatus(status: string, tenantId: string): Promise<IExecution[]> {
    try {
      return await Execution.find({
        executionStatus: status,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find executions by status', error);
      throw error;
    }
  }

  static async findByExecutionMode(mode: string, clientId: string, tenantId: string): Promise<IExecution[]> {
    try {
      return await Execution.find({
        executionMode: mode,
        clientId,
        tenantId,
        deletedAt: null,
      }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find executions by mode', error);
      throw error;
    }
  }

  static async findFailedExecutions(tenantId: string): Promise<IExecution[]> {
    try {
      return await Execution.find({
        executionStatus: 'FAILED',
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find failed executions', error);
      throw error;
    }
  }

  static async findTodayExecutions(clientId: string, tenantId: string): Promise<IExecution[]> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return await Execution.find({
        clientId,
        tenantId,
        executedAt: { $gte: today },
        deletedAt: null,
      }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find today executions', error);
      throw error;
    }
  }

  static async findExecutionsInRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<IExecution[]> {
    try {
      return await Execution.find({
        clientId,
        tenantId,
        executedAt: { $gte: startDate, $lte: endDate },
        deletedAt: null,
      }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find executions in range', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IExecution>): Promise<IExecution | null> {
    try {
      return await Execution.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update execution', error);
      throw error;
    }
  }

  static async updateStatus(id: string, tenantId: string, status: string): Promise<IExecution | null> {
    try {
      return await Execution.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { executionStatus: status, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update execution status', error);
      throw error;
    }
  }

  static async getExecutionStats(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await Execution.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$executionStatus',
            count: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
            avgPrice: { $avg: '$executionPrice' },
          },
        },
      ]);

      const stats = {
        successful: 0,
        failed: 0,
        partial: 0,
        pending: 0,
        totalQuantity: 0,
        avgPrice: 0,
      };

      result.forEach(r => {
        if (r._id === 'SUCCESSFUL') stats.successful = r.count;
        else if (r._id === 'FAILED') stats.failed = r.count;
        else if (r._id === 'PARTIAL') stats.partial = r.count;
        else if (r._id === 'PENDING') stats.pending = r.count;

        stats.totalQuantity += r.totalQuantity;
      });

      stats.avgPrice = result.length > 0 ? result[0].avgPrice : 0;

      return stats;
    } catch (error) {
      logger.error('Failed to get execution stats', error);
      throw error;
    }
  }

  static async bulkCreate(executions: Partial<IExecution>[]): Promise<IExecution[]> {
    try {
      return await Execution.insertMany(executions);
    } catch (error) {
      logger.error('Failed to bulk create executions', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IExecution | null> {
    try {
      return await Execution.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete execution', error);
      throw error;
    }
  }
}

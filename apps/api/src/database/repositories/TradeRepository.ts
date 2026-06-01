import Trade, { ITrade } from '../models/Trade.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('TradeRepository');

export default class TradeRepository {
  static async create(data: Partial<ITrade>): Promise<ITrade> {
    try {
      return await Trade.create(data);
    } catch (error) {
      logger.error('Failed to create trade', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ITrade | null> {
    try {
      return await Trade.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find trade', error);
      throw error;
    }
  }

  static async findByOrderId(orderId: string, tenantId: string): Promise<ITrade[]> {
    try {
      return await Trade.find({ orderId, tenantId, deletedAt: null }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find trades by order', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: ITrade[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Trade.find({ clientId, tenantId, deletedAt: null })
          .sort({ executedAt: -1 })
          .skip(skip)
          .limit(limit),
        Trade.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find trades by client', error);
      throw error;
    }
  }

  static async findBySymbol(symbol: string, exchange: string, clientId: string, tenantId: string): Promise<ITrade[]> {
    try {
      return await Trade.find({
        symbol,
        exchange,
        clientId,
        tenantId,
        deletedAt: null,
      }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find trades by symbol', error);
      throw error;
    }
  }

  static async findTodayTrades(clientId: string, tenantId: string): Promise<ITrade[]> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return await Trade.find({
        clientId,
        tenantId,
        executedAt: { $gte: today },
        deletedAt: null,
      }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find today trades', error);
      throw error;
    }
  }

  static async findTradesInRange(clientId: string, tenantId: string, startDate: Date, endDate: Date): Promise<ITrade[]> {
    try {
      return await Trade.find({
        clientId,
        tenantId,
        executedAt: { $gte: startDate, $lte: endDate },
        deletedAt: null,
      }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find trades in range', error);
      throw error;
    }
  }

  static async findByBrokerTradeId(brokerTradeId: string, tenantId: string): Promise<ITrade | null> {
    try {
      return await Trade.findOne({ brokerTradeId, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find trade by broker ID', error);
      throw error;
    }
  }

  static async findBySide(clientId: string, side: 'BUY' | 'SELL', tenantId: string): Promise<ITrade[]> {
    try {
      return await Trade.find({
        clientId,
        side,
        tenantId,
        deletedAt: null,
      }).sort({ executedAt: -1 });
    } catch (error) {
      logger.error('Failed to find trades by side', error);
      throw error;
    }
  }

  static async bulkCreate(trades: Partial<ITrade>[]): Promise<ITrade[]> {
    try {
      return await Trade.insertMany(trades);
    } catch (error) {
      logger.error('Failed to bulk create trades', error);
      throw error;
    }
  }

  static async getTradeSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await Trade.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$side',
            totalQuantity: { $sum: '$quantity' },
            totalValue: { $sum: '$totalValue' },
            totalCommission: { $sum: '$commission' },
            count: { $sum: 1 },
          },
        },
      ]);

      const summary = {
        buyTrades: 0,
        sellTrades: 0,
        buyQuantity: 0,
        sellQuantity: 0,
        buyValue: 0,
        sellValue: 0,
        totalCommission: 0,
      };

      result.forEach(r => {
        if (r._id === 'BUY') {
          summary.buyTrades = r.count;
          summary.buyQuantity = r.totalQuantity;
          summary.buyValue = r.totalValue;
        } else if (r._id === 'SELL') {
          summary.sellTrades = r.count;
          summary.sellQuantity = r.totalQuantity;
          summary.sellValue = r.totalValue;
        }
        summary.totalCommission += r.totalCommission;
      });

      return summary;
    } catch (error) {
      logger.error('Failed to get trade summary', error);
      throw error;
    }
  }

  static async getTodayTradeStats(tenantId: string): Promise<any> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const result = await Trade.aggregate([
        {
          $match: {
            tenantId,
            executedAt: { $gte: today },
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalTrades: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
            totalValue: { $sum: '$totalValue' },
            totalCommission: { $sum: '$commission' },
          },
        },
      ]);

      return result[0] || { totalTrades: 0, totalQuantity: 0, totalValue: 0, totalCommission: 0 };
    } catch (error) {
      logger.error('Failed to get today trade stats', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ITrade | null> {
    try {
      return await Trade.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete trade', error);
      throw error;
    }
  }
}

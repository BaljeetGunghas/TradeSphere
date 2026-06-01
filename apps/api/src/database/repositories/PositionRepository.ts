import Position, { IPosition } from '../models/Position.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('PositionRepository');

export default class PositionRepository {
  static async create(data: Partial<IPosition>): Promise<IPosition> {
    try {
      return await Position.create(data);
    } catch (error) {
      logger.error('Failed to create position', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IPosition | null> {
    try {
      return await Position.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find position', error);
      throw error;
    }
  }

  static async findByClientAndSymbol(clientId: string, symbol: string, exchange: string, positionType: string, tenantId: string): Promise<IPosition | null> {
    try {
      return await Position.findOne({
        clientId,
        symbol,
        exchange,
        positionType,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find position by symbol', error);
      throw error;
    }
  }

  static async findByClient(clientId: string, tenantId: string): Promise<IPosition[]> {
    try {
      return await Position.find({
        clientId,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find positions by client', error);
      throw error;
    }
  }

  static async findOpenPositions(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IPosition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Position.find({ clientId, tenantId, isOpen: true, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Position.countDocuments({ clientId, tenantId, isOpen: true, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find open positions', error);
      throw error;
    }
  }

  static async findByPositionType(clientId: string, positionType: string, tenantId: string): Promise<IPosition[]> {
    try {
      return await Position.find({
        clientId,
        positionType,
        tenantId,
        isOpen: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find positions by type', error);
      throw error;
    }
  }

  static async findClosedPositions(clientId: string, tenantId: string): Promise<IPosition[]> {
    try {
      return await Position.find({
        clientId,
        tenantId,
        isOpen: false,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find closed positions', error);
      throw error;
    }
  }

  static async findBySymbol(symbol: string, exchange: string, tenantId: string): Promise<IPosition[]> {
    try {
      return await Position.find({
        symbol,
        exchange,
        tenantId,
        isOpen: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find positions by symbol', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IPosition>): Promise<IPosition | null> {
    try {
      return await Position.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date(), lastUpdateTime: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update position', error);
      throw error;
    }
  }

  static async updatePrice(id: string, tenantId: string, lastPrice: number): Promise<IPosition | null> {
    try {
      const position = await Position.findOne({ _id: id, tenantId, deletedAt: null });
      if (!position) return null;

      const marketValue = position.netQuantity * lastPrice;
      const pnl = marketValue - position.buyValue;
      const pnlPercent = position.buyValue > 0 ? (pnl / position.buyValue) * 100 : 0;

      return await Position.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          lastPrice,
          marketValue,
          pnl,
          pnlPercent,
          lastUpdateTime: new Date(),
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update position price', error);
      throw error;
    }
  }

  static async closePosition(id: string, tenantId: string): Promise<IPosition | null> {
    try {
      return await Position.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { isOpen: false, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to close position', error);
      throw error;
    }
  }

  static async getPositionSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const positions = await Position.find({
        clientId,
        tenantId,
        isOpen: true,
        deletedAt: null,
      });

      const summary = {
        totalOpenPositions: positions.length,
        totalLongPositions: 0,
        totalShortPositions: 0,
        totalBuyValue: 0,
        totalSellValue: 0,
        totalMarketValue: 0,
        totalPnl: 0,
        totalPnlPercent: 0,
        intradayCount: 0,
        deliveryCount: 0,
      };

      positions.forEach(p => {
        if (p.netQuantity > 0) summary.totalLongPositions++;
        else if (p.netQuantity < 0) summary.totalShortPositions++;

        summary.totalBuyValue += p.buyValue;
        summary.totalSellValue += p.sellValue;
        summary.totalMarketValue += p.marketValue;
        summary.totalPnl += p.pnl;

        if (p.positionType === 'INTRADAY') summary.intradayCount++;
        else if (p.positionType === 'DELIVERY') summary.deliveryCount++;
      });

      if (summary.totalBuyValue > 0) {
        summary.totalPnlPercent = (summary.totalPnl / summary.totalBuyValue) * 100;
      }

      return summary;
    } catch (error) {
      logger.error('Failed to get position summary', error);
      throw error;
    }
  }

  static async getPnlSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await Position.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$positionType',
            totalPnl: { $sum: '$pnl' },
            count: { $sum: 1 },
            avgPnlPercent: { $avg: '$pnlPercent' },
          },
        },
      ]);

      const summary: any = {
        intraday: { pnl: 0, count: 0, avgPercent: 0 },
        delivery: { pnl: 0, count: 0, avgPercent: 0 },
        total: { pnl: 0, count: 0 },
      };

      result.forEach(r => {
        if (r._id === 'INTRADAY') {
          summary.intraday = { pnl: r.totalPnl, count: r.count, avgPercent: r.avgPnlPercent };
        } else {
          summary.delivery = { pnl: r.totalPnl, count: r.count, avgPercent: r.avgPnlPercent };
        }
        summary.total.pnl += r.totalPnl;
        summary.total.count += r.count;
      });

      return summary;
    } catch (error) {
      logger.error('Failed to get PnL summary', error);
      throw error;
    }
  }

  static async getTopGainers(clientId: string, tenantId: string, limit: number = 10): Promise<IPosition[]> {
    try {
      return await Position.find({
        clientId,
        tenantId,
        isOpen: true,
        deletedAt: null,
      })
        .sort({ pnl: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get top gainers', error);
      throw error;
    }
  }

  static async getTopLosers(clientId: string, tenantId: string, limit: number = 10): Promise<IPosition[]> {
    try {
      return await Position.find({
        clientId,
        tenantId,
        isOpen: true,
        deletedAt: null,
      })
        .sort({ pnl: 1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get top losers', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IPosition | null> {
    try {
      return await Position.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete position', error);
      throw error;
    }
  }

  static async bulkCreate(positions: Partial<IPosition>[]): Promise<IPosition[]> {
    try {
      return await Position.insertMany(positions);
    } catch (error) {
      logger.error('Failed to bulk create positions', error);
      throw error;
    }
  }
}

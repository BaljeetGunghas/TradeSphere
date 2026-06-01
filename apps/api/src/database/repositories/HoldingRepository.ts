import Holding, { IHolding } from '../models/Holding.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('HoldingRepository');

export default class HoldingRepository {
  static async create(data: Partial<IHolding>): Promise<IHolding> {
    try {
      return await Holding.create(data);
    } catch (error) {
      logger.error('Failed to create holding', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IHolding | null> {
    try {
      return await Holding.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find holding', error);
      throw error;
    }
  }

  static async findByPortfolioId(portfolioId: string, tenantId: string): Promise<IHolding[]> {
    try {
      return await Holding.find({ portfolioId, tenantId, deletedAt: null }).sort({ weightage: -1 });
    } catch (error) {
      logger.error('Failed to find holdings by portfolio', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IHolding[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Holding.find({ clientId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Holding.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find holdings by client', error);
      throw error;
    }
  }

  static async findBySymbol(clientId: string, symbol: string, exchange: string, tenantId: string): Promise<IHolding | null> {
    try {
      return await Holding.findOne({ clientId, symbol, exchange, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find holding by symbol', error);
      throw error;
    }
  }

  static async findTopGainers(clientId: string, tenantId: string, limit: number = 10): Promise<IHolding[]> {
    try {
      return await Holding.find({ clientId, tenantId, deletedAt: null })
        .sort({ unrealizedPnL: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to find top gainers', error);
      throw error;
    }
  }

  static async findTopLosers(clientId: string, tenantId: string, limit: number = 10): Promise<IHolding[]> {
    try {
      return await Holding.find({ clientId, tenantId, deletedAt: null })
        .sort({ unrealizedPnL: 1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to find top losers', error);
      throw error;
    }
  }

  static async findBySector(clientId: string, sector: string, tenantId: string): Promise<IHolding[]> {
    try {
      return await Holding.find({ clientId, sector, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find holdings by sector', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IHolding>): Promise<IHolding | null> {
    try {
      return await Holding.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date(), lastUpdatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update holding', error);
      throw error;
    }
  }

  static async updatePrice(id: string, tenantId: string, marketPrice: number): Promise<IHolding | null> {
    try {
      const holding = await Holding.findOne({ _id: id, tenantId, deletedAt: null });
      if (!holding) return null;

      const marketValue = holding.quantity * marketPrice;
      const unrealizedPnL = marketValue - holding.investedValue;
      const dayPnL = (marketPrice - holding.averagePrice) * holding.quantity;
      const dayPnLPercent = holding.averagePrice > 0 ? (dayPnL / holding.investedValue) * 100 : 0;

      return await Holding.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          marketPrice,
          marketValue,
          unrealizedPnL,
          dayPnL,
          dayPnLPercent,
          lastUpdatedAt: new Date(),
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update holding price', error);
      throw error;
    }
  }

  static async updateWeightage(portfolioId: string, tenantId: string, portfolioValue: number): Promise<number> {
    try {
      const holdings = await Holding.find({ portfolioId, tenantId, deletedAt: null });

      let updated = 0;
      for (const holding of holdings) {
        const weightage = portfolioValue > 0 ? (holding.marketValue / portfolioValue) * 100 : 0;
        await Holding.updateOne(
          { _id: holding._id },
          { weightage, updatedAt: new Date() }
        );
        updated++;
      }

      return updated;
    } catch (error) {
      logger.error('Failed to update weightages', error);
      throw error;
    }
  }

  static async getHoldingSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await Holding.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalHoldings: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
            totalInvestedValue: { $sum: '$investedValue' },
            totalMarketValue: { $sum: '$marketValue' },
            totalUnrealizedPnL: { $sum: '$unrealizedPnL' },
            totalRealizedPnL: { $sum: '$realizedPnL' },
            avgWeightage: { $avg: '$weightage' },
          },
        },
      ]);

      return result[0] || {
        totalHoldings: 0,
        totalQuantity: 0,
        totalInvestedValue: 0,
        totalMarketValue: 0,
        totalUnrealizedPnL: 0,
        totalRealizedPnL: 0,
        avgWeightage: 0,
      };
    } catch (error) {
      logger.error('Failed to get holding summary', error);
      throw error;
    }
  }

  static async getSectorAllocation(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await Holding.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$sector',
            value: { $sum: '$marketValue' },
            pnl: { $sum: '$unrealizedPnL' },
            count: { $sum: 1 },
          },
        },
        {
          $sort: { value: -1 },
        },
      ]);
    } catch (error) {
      logger.error('Failed to get sector allocation', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IHolding | null> {
    try {
      return await Holding.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete holding', error);
      throw error;
    }
  }

  static async bulkCreate(holdings: Partial<IHolding>[]): Promise<IHolding[]> {
    try {
      return await Holding.insertMany(holdings);
    } catch (error) {
      logger.error('Failed to bulk create holdings', error);
      throw error;
    }
  }

  static async bulkDelete(ids: string[], tenantId: string): Promise<number> {
    try {
      const result = await Holding.updateMany(
        { _id: { $in: ids }, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() }
      );
      return result.modifiedCount;
    } catch (error) {
      logger.error('Failed to bulk delete holdings', error);
      throw error;
    }
  }
}

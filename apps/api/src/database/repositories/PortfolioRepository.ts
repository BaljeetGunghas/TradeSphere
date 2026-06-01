import Portfolio, { IPortfolio } from '../models/Portfolio.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('PortfolioRepository');

export default class PortfolioRepository {
  static async create(data: Partial<IPortfolio>): Promise<IPortfolio> {
    try {
      return await Portfolio.create(data);
    } catch (error) {
      logger.error('Failed to create portfolio', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find portfolio', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOne({ clientId, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find portfolio by client', error);
      throw error;
    }
  }

  static async findByProviderId(providerId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IPortfolio[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Portfolio.find({ providerId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Portfolio.countDocuments({ providerId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find portfolios by provider', error);
      throw error;
    }
  }

  static async findAll(tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IPortfolio[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Portfolio.find({ tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Portfolio.countDocuments({ tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find all portfolios', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IPortfolio>): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update portfolio', error);
      throw error;
    }
  }

  static async updateMetrics(id: string, tenantId: string, metrics: any): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          marketValue: metrics.marketValue,
          unrealizedPnL: metrics.unrealizedPnL,
          realizedPnL: metrics.realizedPnL,
          dayPnL: metrics.dayPnL,
          totalPnL: metrics.totalPnL,
          totalPnLPercent: metrics.totalPnLPercent,
          portfolioReturn: metrics.portfolioReturn,
          usedCapital: metrics.usedCapital,
          investedCapital: metrics.investedCapital,
          availableCapital: metrics.availableCapital,
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update portfolio metrics', error);
      throw error;
    }
  }

  static async updatePerformanceMetrics(id: string, tenantId: string, metrics: any): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          performanceMetrics: metrics,
          xirr: metrics.xirr,
          cagr: metrics.cagr,
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update performance metrics', error);
      throw error;
    }
  }

  static async updateRiskScore(id: string, tenantId: string, riskScore: number): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { riskScore, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update risk score', error);
      throw error;
    }
  }

  static async addHolding(id: string, tenantId: string, instrumentId: string, quantity: number): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          $addToSet: { holdings: { instrumentId, quantity } },
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to add holding', error);
      throw error;
    }
  }

  static async removeHolding(id: string, tenantId: string, instrumentId: string): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          $pull: { holdings: { instrumentId } },
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to remove holding', error);
      throw error;
    }
  }

  static async findByStatus(status: string, tenantId: string): Promise<IPortfolio[]> {
    try {
      return await Portfolio.find({ status, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find portfolios by status', error);
      throw error;
    }
  }

  static async getPortfolioStats(tenantId: string): Promise<any> {
    try {
      const result = await Portfolio.aggregate([
        {
          $match: {
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalPortfolios: { $sum: 1 },
            totalCapital: { $sum: '$totalCapital' },
            totalMarketValue: { $sum: '$marketValue' },
            totalPnL: { $sum: '$totalPnL' },
            averageReturn: { $avg: '$portfolioReturn' },
            averageRiskScore: { $avg: '$riskScore' },
          },
        },
      ]);

      return result[0] || {
        totalPortfolios: 0,
        totalCapital: 0,
        totalMarketValue: 0,
        totalPnL: 0,
        averageReturn: 0,
        averageRiskScore: 0,
      };
    } catch (error) {
      logger.error('Failed to get portfolio stats', error);
      throw error;
    }
  }

  static async getTopPortfolios(tenantId: string, limit: number = 10): Promise<IPortfolio[]> {
    try {
      return await Portfolio.find({ tenantId, deletedAt: null })
        .sort({ totalPnL: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get top portfolios', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IPortfolio | null> {
    try {
      return await Portfolio.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete portfolio', error);
      throw error;
    }
  }

  static async bulkCreate(portfolios: Partial<IPortfolio>[]): Promise<IPortfolio[]> {
    try {
      return await Portfolio.insertMany(portfolios);
    } catch (error) {
      logger.error('Failed to bulk create portfolios', error);
      throw error;
    }
  }
}

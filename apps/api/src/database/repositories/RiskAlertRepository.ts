import RiskAlert, { IRiskAlert } from '../models/RiskAlert.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('RiskAlertRepository');

export default class RiskAlertRepository {
  static async create(data: Partial<IRiskAlert>): Promise<IRiskAlert> {
    try {
      return await RiskAlert.create(data);
    } catch (error) {
      logger.error('Failed to create risk alert', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IRiskAlert | null> {
    try {
      return await RiskAlert.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find risk alert', error);
      throw error;
    }
  }

  static async findByClientId(clientId: string, tenantId: string, page: number = 1, limit: number = 50): Promise<{ data: IRiskAlert[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        RiskAlert.find({ clientId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        RiskAlert.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find risk alerts by client', error);
      throw error;
    }
  }

  static async findActiveAlerts(clientId: string, tenantId: string): Promise<IRiskAlert[]> {
    try {
      return await RiskAlert.find({
        clientId,
        tenantId,
        isActive: true,
        deletedAt: null,
      }).sort({ severity: -1, createdAt: -1 });
    } catch (error) {
      logger.error('Failed to find active alerts', error);
      throw error;
    }
  }

  static async findBySeverity(clientId: string, severity: string, tenantId: string): Promise<IRiskAlert[]> {
    try {
      return await RiskAlert.find({
        clientId,
        severity,
        tenantId,
        isActive: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find alerts by severity', error);
      throw error;
    }
  }

  static async findByAlertType(clientId: string, alertType: string, tenantId: string): Promise<IRiskAlert[]> {
    try {
      return await RiskAlert.find({
        clientId,
        alertType,
        tenantId,
        isActive: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find alerts by type', error);
      throw error;
    }
  }

  static async findByPortfolioId(portfolioId: string, tenantId: string): Promise<IRiskAlert[]> {
    try {
      return await RiskAlert.find({
        portfolioId,
        tenantId,
        isActive: true,
        deletedAt: null,
      }).sort({ severity: -1 });
    } catch (error) {
      logger.error('Failed to find alerts by portfolio', error);
      throw error;
    }
  }

  static async findByProviderId(providerId: string, tenantId: string): Promise<IRiskAlert[]> {
    try {
      return await RiskAlert.find({
        providerId,
        tenantId,
        isActive: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find alerts by provider', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IRiskAlert>): Promise<IRiskAlert | null> {
    try {
      return await RiskAlert.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update risk alert', error);
      throw error;
    }
  }

  static async acknowledgeAlert(id: string, tenantId: string, userId: string): Promise<IRiskAlert | null> {
    try {
      return await RiskAlert.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          acknowledgedAt: new Date(),
          acknowledgedBy: userId,
          isActive: false,
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to acknowledge alert', error);
      throw error;
    }
  }

  static async deactivateAlert(id: string, tenantId: string): Promise<IRiskAlert | null> {
    try {
      return await RiskAlert.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { isActive: false, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to deactivate alert', error);
      throw error;
    }
  }

  static async getAlertSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      const result = await RiskAlert.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$severity',
            count: { $sum: 1 },
          },
        },
      ]);

      const summary = {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        total: 0,
      };

      result.forEach((r: any) => {
        summary[r._id.toLowerCase() as keyof typeof summary] = r.count;
        summary.total += r.count;
      });

      return summary;
    } catch (error) {
      logger.error('Failed to get alert summary', error);
      throw error;
    }
  }

  static async getAlertsByType(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await RiskAlert.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            isActive: true,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$alertType',
            count: { $sum: 1 },
            alerts: { $push: '$$ROOT' },
          },
        },
      ]);
    } catch (error) {
      logger.error('Failed to get alerts by type', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IRiskAlert | null> {
    try {
      return await RiskAlert.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete risk alert', error);
      throw error;
    }
  }

  static async bulkCreate(alerts: Partial<IRiskAlert>[]): Promise<IRiskAlert[]> {
    try {
      return await RiskAlert.insertMany(alerts);
    } catch (error) {
      logger.error('Failed to bulk create risk alerts', error);
      throw error;
    }
  }

  static async findCriticalAlerts(tenantId: string): Promise<IRiskAlert[]> {
    try {
      return await RiskAlert.find({
        tenantId,
        severity: 'CRITICAL',
        isActive: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find critical alerts', error);
      throw error;
    }
  }
}

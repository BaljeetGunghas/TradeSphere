import AuditLog, { IAuditLog } from '../models/AuditLog.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('AuditLogRepository');

export default class AuditLogRepository {
  static async create(data: Partial<IAuditLog>): Promise<IAuditLog> {
    try {
      return await AuditLog.create(data);
    } catch (error) {
      logger.error('Failed to create audit log', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IAuditLog | null> {
    try {
      return await AuditLog.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find audit log', error);
      throw error;
    }
  }

  static async findByUserId(
    userId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({ userId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({ userId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find audit logs by user', error);
      throw error;
    }
  }

  static async findByAction(
    action: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({ action, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({ action, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find audit logs by action', error);
      throw error;
    }
  }

  static async findByResourceType(
    resourceType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({ resourceType, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({ resourceType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find audit logs by resource type', error);
      throw error;
    }
  }

  static async findByResourceId(
    resourceId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({ resourceId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({ resourceId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find audit logs by resource ID', error);
      throw error;
    }
  }

  static async findBySeverity(
    severity: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({ severity, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({ severity, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find audit logs by severity', error);
      throw error;
    }
  }

  static async findByDateRange(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({
          createdAt: { $gte: startDate, $lte: endDate },
          tenantId,
          deletedAt: null,
        })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({
          createdAt: { $gte: startDate, $lte: endDate },
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find audit logs by date range', error);
      throw error;
    }
  }

  static async findByComplianceFlags(
    flags: string[],
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({
          complianceFlags: { $in: flags },
          tenantId,
          deletedAt: null,
        })
          .sort({ severity: -1, createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({
          complianceFlags: { $in: flags },
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find audit logs by compliance flags', error);
      throw error;
    }
  }

  static async findFailedOperations(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IAuditLog[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        AuditLog.find({ status: 'FAILED', tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        AuditLog.countDocuments({ status: 'FAILED', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find failed operations', error);
      throw error;
    }
  }

  static async getStatistics(
    tenantId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<Record<string, any>> {
    try {
      const query: Record<string, any> = { tenantId, deletedAt: null };

      if (startDate && endDate) {
        query.createdAt = { $gte: startDate, $lte: endDate };
      }

      const [totalLogs, totalBySeverity, totalByAction, totalByStatus] = await Promise.all([
        AuditLog.countDocuments(query),
        AuditLog.aggregate([
          { $match: query },
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ]),
        AuditLog.aggregate([
          { $match: query },
          { $group: { _id: '$action', count: { $sum: 1 } } },
        ]),
        AuditLog.aggregate([
          { $match: query },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
      ]);

      return {
        totalLogs,
        bySeverity: totalBySeverity,
        byAction: totalByAction,
        byStatus: totalByStatus,
      };
    } catch (error) {
      logger.error('Failed to get audit statistics', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IAuditLog | null> {
    try {
      return await AuditLog.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete audit log', error);
      throw error;
    }
  }
}

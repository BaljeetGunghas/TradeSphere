import ComplianceViolation, { IComplianceViolation } from '../models/ComplianceViolation.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ComplianceViolationRepository');

export default class ComplianceViolationRepository {
  static async create(data: Partial<IComplianceViolation>): Promise<IComplianceViolation> {
    try {
      return await ComplianceViolation.create(data);
    } catch (error) {
      logger.error('Failed to create compliance violation', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IComplianceViolation | null> {
    try {
      return await ComplianceViolation.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find compliance violation', error);
      throw error;
    }
  }

  static async findByStatus(
    status: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IComplianceViolation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ComplianceViolation.find({ status, tenantId, deletedAt: null })
          .sort({ severity: -1, detectedAt: -1 })
          .skip(skip)
          .limit(limit),
        ComplianceViolation.countDocuments({ status, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find violations by status', error);
      throw error;
    }
  }

  static async findBySeverity(
    severity: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IComplianceViolation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ComplianceViolation.find({ severity, tenantId, deletedAt: null })
          .sort({ detectedAt: -1 })
          .skip(skip)
          .limit(limit),
        ComplianceViolation.countDocuments({ severity, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find violations by severity', error);
      throw error;
    }
  }

  static async findByUserId(
    userId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IComplianceViolation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ComplianceViolation.find({ userId, tenantId, deletedAt: null })
          .sort({ detectedAt: -1 })
          .skip(skip)
          .limit(limit),
        ComplianceViolation.countDocuments({ userId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find violations by user', error);
      throw error;
    }
  }

  static async findOpenViolations(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IComplianceViolation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ComplianceViolation.find({
          status: { $in: ['OPEN', 'INVESTIGATING', 'ESCALATED'] },
          tenantId,
          deletedAt: null,
        })
          .sort({ severity: -1, detectedAt: -1 })
          .skip(skip)
          .limit(limit),
        ComplianceViolation.countDocuments({
          status: { $in: ['OPEN', 'INVESTIGATING', 'ESCALATED'] },
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find open violations', error);
      throw error;
    }
  }

  static async findByFramework(
    framework: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IComplianceViolation[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ComplianceViolation.find({
          complianceFramework: framework,
          tenantId,
          deletedAt: null,
        })
          .sort({ severity: -1, detectedAt: -1 })
          .skip(skip)
          .limit(limit),
        ComplianceViolation.countDocuments({
          complianceFramework: framework,
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find violations by framework', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IComplianceViolation>
  ): Promise<IComplianceViolation | null> {
    try {
      return await ComplianceViolation.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update compliance violation', error);
      throw error;
    }
  }

  static async resolve(
    id: string,
    tenantId: string,
    resolutionNotes: string,
    remediationActions?: string[]
  ): Promise<IComplianceViolation | null> {
    try {
      return await ComplianceViolation.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          status: 'RESOLVED',
          resolvedAt: new Date(),
          resolutionNotes,
          remediationActions,
          remediationCompleted: true,
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to resolve violation', error);
      throw error;
    }
  }

  static async getViolationStats(tenantId: string): Promise<Record<string, any>> {
    try {
      const [bySeverity, byStatus, byFramework] = await Promise.all([
        ComplianceViolation.aggregate([
          { $match: { tenantId, deletedAt: null } },
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ]),
        ComplianceViolation.aggregate([
          { $match: { tenantId, deletedAt: null } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        ComplianceViolation.aggregate([
          { $match: { tenantId, deletedAt: null } },
          { $group: { _id: '$complianceFramework', count: { $sum: 1 } } },
        ]),
      ]);

      return {
        bySeverity,
        byStatus,
        byFramework,
      };
    } catch (error) {
      logger.error('Failed to get violation statistics', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IComplianceViolation | null> {
    try {
      return await ComplianceViolation.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete compliance violation', error);
      throw error;
    }
  }
}

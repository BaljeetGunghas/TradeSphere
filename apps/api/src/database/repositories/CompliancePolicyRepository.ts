import CompliancePolicy, { ICompliancePolicy } from '../models/CompliancePolicy.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CompliancePolicyRepository');

export default class CompliancePolicyRepository {
  static async create(data: Partial<ICompliancePolicy>): Promise<ICompliancePolicy> {
    try {
      return await CompliancePolicy.create(data);
    } catch (error) {
      logger.error('Failed to create compliance policy', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICompliancePolicy | null> {
    try {
      return await CompliancePolicy.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find compliance policy', error);
      throw error;
    }
  }

  static async findBySlug(slug: string, tenantId: string): Promise<ICompliancePolicy | null> {
    try {
      return await CompliancePolicy.findOne({ slug, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find compliance policy by slug', error);
      throw error;
    }
  }

  static async findByType(
    policyType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompliancePolicy[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompliancePolicy.find({ policyType, status: 'ACTIVE', tenantId, deletedAt: null })
          .sort({ effectiveDate: -1 })
          .skip(skip)
          .limit(limit),
        CompliancePolicy.countDocuments({ policyType, status: 'ACTIVE', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find policies by type', error);
      throw error;
    }
  }

  static async findActive(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompliancePolicy[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const now = new Date();
      const [data, total] = await Promise.all([
        CompliancePolicy.find({
          status: 'ACTIVE',
          effectiveDate: { $lte: now },
          $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
          tenantId,
          deletedAt: null,
        })
          .sort({ effectiveDate: -1 })
          .skip(skip)
          .limit(limit),
        CompliancePolicy.countDocuments({
          status: 'ACTIVE',
          effectiveDate: { $lte: now },
          $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find active policies', error);
      throw error;
    }
  }

  static async findApplicableTo(
    resourceType: string,
    userRole: string,
    tenantId: string
  ): Promise<ICompliancePolicy[]> {
    try {
      const now = new Date();
      return await CompliancePolicy.find({
        status: 'ACTIVE',
        effectiveDate: { $lte: now },
        $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
        $or: [
          { applicableResourceTypes: resourceType },
          { applicableResourceTypes: { $size: 0 } },
        ],
        $or: [
          { applicableRoles: userRole },
          { applicableRoles: { $size: 0 } },
        ],
        tenantId,
        deletedAt: null,
      }).sort({ enforcementLevel: -1 });
    } catch (error) {
      logger.error('Failed to find applicable policies', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICompliancePolicy>
  ): Promise<ICompliancePolicy | null> {
    try {
      return await CompliancePolicy.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update compliance policy', error);
      throw error;
    }
  }

  static async incrementVersion(id: string, tenantId: string): Promise<ICompliancePolicy | null> {
    try {
      return await CompliancePolicy.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { version: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment policy version', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ICompliancePolicy | null> {
    try {
      return await CompliancePolicy.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete compliance policy', error);
      throw error;
    }
  }
}

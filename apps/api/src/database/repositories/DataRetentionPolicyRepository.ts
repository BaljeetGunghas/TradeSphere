import DataRetentionPolicy, { IDataRetentionPolicy } from '../models/DataRetentionPolicy.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('DataRetentionPolicyRepository');

export default class DataRetentionPolicyRepository {
  static async create(data: Partial<IDataRetentionPolicy>): Promise<IDataRetentionPolicy> {
    try {
      return await DataRetentionPolicy.create(data);
    } catch (error) {
      logger.error('Failed to create data retention policy', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IDataRetentionPolicy | null> {
    try {
      return await DataRetentionPolicy.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find data retention policy', error);
      throw error;
    }
  }

  static async findByResourceType(
    resourceType: string,
    tenantId: string
  ): Promise<IDataRetentionPolicy | null> {
    try {
      return await DataRetentionPolicy.findOne({
        resourceType,
        status: 'ACTIVE',
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find policy by resource type', error);
      throw error;
    }
  }

  static async findActive(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IDataRetentionPolicy[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        DataRetentionPolicy.find({ status: 'ACTIVE', tenantId, deletedAt: null })
          .sort({ resourceType: 1 })
          .skip(skip)
          .limit(limit),
        DataRetentionPolicy.countDocuments({ status: 'ACTIVE', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find active policies', error);
      throw error;
    }
  }

  static async findDueForExecution(tenantId: string): Promise<IDataRetentionPolicy[]> {
    try {
      const now = new Date();
      const nextExecution = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      return await DataRetentionPolicy.find({
        status: 'ACTIVE',
        tenantId,
        deletedAt: null,
        $or: [
          { lastExecution: null },
          { lastExecution: { $lt: nextExecution } },
        ],
      });
    } catch (error) {
      logger.error('Failed to find policies due for execution', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IDataRetentionPolicy>
  ): Promise<IDataRetentionPolicy | null> {
    try {
      return await DataRetentionPolicy.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update data retention policy', error);
      throw error;
    }
  }

  static async updateExecution(
    id: string,
    tenantId: string,
    recordsRetained: number,
    recordsArchived: number,
    recordsDeleted: number,
    nextExecution: Date
  ): Promise<IDataRetentionPolicy | null> {
    try {
      return await DataRetentionPolicy.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          lastExecution: new Date(),
          records_retained: recordsRetained,
          records_archived: recordsArchived,
          records_deleted: recordsDeleted,
          nextExecution,
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update execution', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IDataRetentionPolicy | null> {
    try {
      return await DataRetentionPolicy.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete data retention policy', error);
      throw error;
    }
  }
}

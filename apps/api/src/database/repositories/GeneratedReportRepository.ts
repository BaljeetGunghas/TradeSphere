import GeneratedReport, { IGeneratedReport } from '../models/GeneratedReport.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('GeneratedReportRepository');

export default class GeneratedReportRepository {
  static async create(data: Partial<IGeneratedReport>): Promise<IGeneratedReport> {
    try {
      return await GeneratedReport.create(data);
    } catch (error) {
      logger.error('Failed to create generated report', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IGeneratedReport | null> {
    try {
      return await GeneratedReport.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find generated report', error);
      throw error;
    }
  }

  static async findByGeneratedBy(
    generatedBy: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IGeneratedReport[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        GeneratedReport.find({ generatedBy, tenantId, deletedAt: null })
          .sort({ generatedAt: -1 })
          .skip(skip)
          .limit(limit),
        GeneratedReport.countDocuments({ generatedBy, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find reports by generatedBy', error);
      throw error;
    }
  }

  static async findByType(
    reportType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IGeneratedReport[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        GeneratedReport.find({ reportType, status: 'COMPLETED', tenantId, deletedAt: null })
          .sort({ generatedAt: -1 })
          .skip(skip)
          .limit(limit),
        GeneratedReport.countDocuments({
          reportType,
          status: 'COMPLETED',
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find reports by type', error);
      throw error;
    }
  }

  static async findByStatus(
    status: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IGeneratedReport[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        GeneratedReport.find({ status, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        GeneratedReport.countDocuments({ status, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find reports by status', error);
      throw error;
    }
  }

  static async findExpired(tenantId: string): Promise<IGeneratedReport[]> {
    try {
      return await GeneratedReport.find({
        expiresAt: { $lt: new Date() },
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find expired reports', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IGeneratedReport>
  ): Promise<IGeneratedReport | null> {
    try {
      return await GeneratedReport.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update generated report', error);
      throw error;
    }
  }

  static async incrementDownloadCount(
    id: string,
    tenantId: string
  ): Promise<IGeneratedReport | null> {
    try {
      return await GeneratedReport.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { downloadCount: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment download count', error);
      throw error;
    }
  }

  static async addShare(id: string, userId: string, tenantId: string): Promise<IGeneratedReport | null> {
    try {
      return await GeneratedReport.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $addToSet: { sharedWith: userId }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to add share', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IGeneratedReport | null> {
    try {
      return await GeneratedReport.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete generated report', error);
      throw error;
    }
  }

  static async findByDateRange(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IGeneratedReport[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        GeneratedReport.find({
          generatedAt: { $gte: startDate, $lte: endDate },
          status: 'COMPLETED',
          tenantId,
          deletedAt: null,
        })
          .sort({ generatedAt: -1 })
          .skip(skip)
          .limit(limit),
        GeneratedReport.countDocuments({
          generatedAt: { $gte: startDate, $lte: endDate },
          status: 'COMPLETED',
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find reports by date range', error);
      throw error;
    }
  }
}

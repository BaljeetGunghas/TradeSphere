import ReportTemplate, { IReportTemplate } from '../models/ReportTemplate.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ReportTemplateRepository');

export default class ReportTemplateRepository {
  static async create(data: Partial<IReportTemplate>): Promise<IReportTemplate> {
    try {
      return await ReportTemplate.create(data);
    } catch (error) {
      logger.error('Failed to create report template', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IReportTemplate | null> {
    try {
      return await ReportTemplate.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find report template', error);
      throw error;
    }
  }

  static async findBySlug(slug: string, tenantId: string): Promise<IReportTemplate | null> {
    try {
      return await ReportTemplate.findOne({ slug, tenantId, status: 'ACTIVE', deletedAt: null });
    } catch (error) {
      logger.error('Failed to find template by slug', error);
      throw error;
    }
  }

  static async findByType(
    reportType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportTemplate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportTemplate.find({ reportType, status: 'ACTIVE', tenantId, deletedAt: null })
          .sort({ usage: -1 })
          .skip(skip)
          .limit(limit),
        ReportTemplate.countDocuments({ reportType, status: 'ACTIVE', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find templates by type', error);
      throw error;
    }
  }

  static async findActive(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportTemplate[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportTemplate.find({ status: 'ACTIVE', tenantId, deletedAt: null })
          .sort({ usage: -1 })
          .skip(skip)
          .limit(limit),
        ReportTemplate.countDocuments({ status: 'ACTIVE', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find active templates', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IReportTemplate>
  ): Promise<IReportTemplate | null> {
    try {
      return await ReportTemplate.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update template', error);
      throw error;
    }
  }

  static async incrementUsage(id: string, tenantId: string): Promise<IReportTemplate | null> {
    try {
      return await ReportTemplate.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { usage: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment usage', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IReportTemplate | null> {
    try {
      return await ReportTemplate.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete template', error);
      throw error;
    }
  }
}

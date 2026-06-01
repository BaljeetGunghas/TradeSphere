import ReportSchedule, { IReportSchedule } from '../models/ReportSchedule.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ReportScheduleRepository');

export default class ReportScheduleRepository {
  static async create(data: Partial<IReportSchedule>): Promise<IReportSchedule> {
    try {
      return await ReportSchedule.create(data);
    } catch (error) {
      logger.error('Failed to create report schedule', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IReportSchedule | null> {
    try {
      return await ReportSchedule.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find report schedule', error);
      throw error;
    }
  }

  static async findActive(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportSchedule[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportSchedule.find({ isActive: true, tenantId, deletedAt: null })
          .sort({ nextRun: 1 })
          .skip(skip)
          .limit(limit),
        ReportSchedule.countDocuments({ isActive: true, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find active schedules', error);
      throw error;
    }
  }

  static async findDueForExecution(tenantId: string): Promise<IReportSchedule[]> {
    try {
      return await ReportSchedule.find({
        isActive: true,
        nextRun: { $lte: new Date() },
        tenantId,
        deletedAt: null,
      }).sort({ nextRun: 1 });
    } catch (error) {
      logger.error('Failed to find due schedules', error);
      throw error;
    }
  }

  static async findByTemplate(
    templateId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportSchedule[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportSchedule.find({ templateId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReportSchedule.countDocuments({ templateId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find schedules by template', error);
      throw error;
    }
  }

  static async findByCreatedBy(
    createdBy: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportSchedule[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportSchedule.find({ createdBy, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReportSchedule.countDocuments({ createdBy, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find schedules by createdBy', error);
      throw error;
    }
  }

  static async findByScheduledFor(
    scheduledFor: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportSchedule[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportSchedule.find({ scheduledFor, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReportSchedule.countDocuments({ scheduledFor, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find schedules by scheduledFor', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IReportSchedule>
  ): Promise<IReportSchedule | null> {
    try {
      return await ReportSchedule.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update report schedule', error);
      throw error;
    }
  }

  static async updateLastRun(
    id: string,
    tenantId: string,
    status: 'SUCCESS' | 'FAILED',
    nextRun: Date
  ): Promise<IReportSchedule | null> {
    try {
      const updateData: any = {
        lastRun: new Date(),
        lastStatus: status,
        nextRun,
        updatedAt: new Date(),
      };

      if (status === 'SUCCESS') {
        updateData.$inc = { successCount: 1 };
      } else {
        updateData.$inc = { failureCount: 1 };
      }

      return await ReportSchedule.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        updateData,
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update last run', error);
      throw error;
    }
  }

  static async toggleActive(
    id: string,
    tenantId: string,
    isActive: boolean
  ): Promise<IReportSchedule | null> {
    try {
      return await ReportSchedule.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { isActive, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to toggle active status', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IReportSchedule | null> {
    try {
      return await ReportSchedule.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date(), isActive: false },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete schedule', error);
      throw error;
    }
  }
}

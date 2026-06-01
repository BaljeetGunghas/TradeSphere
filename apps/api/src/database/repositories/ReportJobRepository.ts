import ReportJob, { IReportJob } from '../models/ReportJob.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ReportJobRepository');

export default class ReportJobRepository {
  static async create(data: Partial<IReportJob>): Promise<IReportJob> {
    try {
      return await ReportJob.create(data);
    } catch (error) {
      logger.error('Failed to create report job', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IReportJob | null> {
    try {
      return await ReportJob.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find report job', error);
      throw error;
    }
  }

  static async findPending(
    tenantId: string,
    limit: number = 10
  ): Promise<IReportJob[]> {
    try {
      return await ReportJob.find({ status: 'PENDING', tenantId, deletedAt: null })
        .sort({ priority: -1, createdAt: 1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to find pending jobs', error);
      throw error;
    }
  }

  static async findProcessing(tenantId: string): Promise<IReportJob[]> {
    try {
      return await ReportJob.find({ status: 'PROCESSING', tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find processing jobs', error);
      throw error;
    }
  }

  static async findBySchedule(
    scheduleId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportJob[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportJob.find({ scheduleId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReportJob.countDocuments({ scheduleId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find jobs by schedule', error);
      throw error;
    }
  }

  static async findByStatus(
    status: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportJob[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportJob.find({ status, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReportJob.countDocuments({ status, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find jobs by status', error);
      throw error;
    }
  }

  static async findByJobType(
    jobType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportJob[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportJob.find({ jobType, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReportJob.countDocuments({ jobType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find jobs by type', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IReportJob>
  ): Promise<IReportJob | null> {
    try {
      return await ReportJob.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update report job', error);
      throw error;
    }
  }

  static async incrementRetry(id: string, tenantId: string): Promise<IReportJob | null> {
    try {
      return await ReportJob.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { retryCount: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment retry count', error);
      throw error;
    }
  }

  static async updateStatus(
    id: string,
    tenantId: string,
    status: string,
    metadata?: Record<string, any>
  ): Promise<IReportJob | null> {
    try {
      const updateData: any = { status, updatedAt: new Date() };

      if (status === 'PROCESSING') {
        updateData.startTime = new Date();
      } else if (status === 'COMPLETED' || status === 'FAILED') {
        updateData.endTime = new Date();
        updateData.duration = new Date().getTime() - (await this.findById(id, tenantId))?.startTime?.getTime() || 0;
      }

      if (metadata) {
        updateData.metadata = metadata;
      }

      return await ReportJob.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        updateData,
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update job status', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IReportJob | null> {
    try {
      return await ReportJob.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete report job', error);
      throw error;
    }
  }

  static async findByDateRange(
    tenantId: string,
    startDate: Date,
    endDate: Date,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IReportJob[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        ReportJob.find({
          createdAt: { $gte: startDate, $lte: endDate },
          tenantId,
          deletedAt: null,
        })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        ReportJob.countDocuments({
          createdAt: { $gte: startDate, $lte: endDate },
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find jobs by date range', error);
      throw error;
    }
  }
}

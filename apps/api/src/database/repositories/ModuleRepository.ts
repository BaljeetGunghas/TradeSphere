import Module, { IModule } from '../models/Module.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ModuleRepository');

export default class ModuleRepository {
  static async create(data: Partial<IModule>): Promise<IModule> {
    try {
      return await Module.create(data);
    } catch (error) {
      logger.error('Failed to create module', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IModule | null> {
    try {
      return await Module.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find module', error);
      throw error;
    }
  }

  static async findByCourse(
    courseId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IModule[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Module.find({ courseId, tenantId, deletedAt: null })
          .sort({ order: 1 })
          .skip(skip)
          .limit(limit),
        Module.countDocuments({ courseId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find modules by course', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IModule>): Promise<IModule | null> {
    try {
      return await Module.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update module', error);
      throw error;
    }
  }

  static async incrementLessons(id: string, tenantId: string): Promise<IModule | null> {
    try {
      return await Module.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { lessonsCount: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment lessons', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IModule | null> {
    try {
      return await Module.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete module', error);
      throw error;
    }
  }
}

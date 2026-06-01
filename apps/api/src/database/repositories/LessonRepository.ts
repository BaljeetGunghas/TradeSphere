import Lesson, { ILesson } from '../models/Lesson.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('LessonRepository');

export default class LessonRepository {
  static async create(data: Partial<ILesson>): Promise<ILesson> {
    try {
      return await Lesson.create(data);
    } catch (error) {
      logger.error('Failed to create lesson', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ILesson | null> {
    try {
      return await Lesson.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find lesson', error);
      throw error;
    }
  }

  static async findByCourse(
    courseId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ILesson[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Lesson.find({ courseId, tenantId, deletedAt: null })
          .sort({ order: 1 })
          .skip(skip)
          .limit(limit),
        Lesson.countDocuments({ courseId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find lessons by course', error);
      throw error;
    }
  }

  static async findByModule(
    moduleId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ILesson[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Lesson.find({ moduleId, tenantId, deletedAt: null })
          .sort({ order: 1 })
          .skip(skip)
          .limit(limit),
        Lesson.countDocuments({ moduleId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find lessons by module', error);
      throw error;
    }
  }

  static async findByType(
    type: string,
    courseId: string,
    tenantId: string
  ): Promise<ILesson[]> {
    try {
      return await Lesson.find({
        type,
        courseId,
        tenantId,
        deletedAt: null,
      }).sort({ order: 1 });
    } catch (error) {
      logger.error('Failed to find lessons by type', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<ILesson>): Promise<ILesson | null> {
    try {
      return await Lesson.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update lesson', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ILesson | null> {
    try {
      return await Lesson.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete lesson', error);
      throw error;
    }
  }
}

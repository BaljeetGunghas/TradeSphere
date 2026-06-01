import Course, { ICourse } from '../models/Course.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CourseRepository');

export default class CourseRepository {
  static async create(data: Partial<ICourse>): Promise<ICourse> {
    try {
      return await Course.create(data);
    } catch (error) {
      logger.error('Failed to create course', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICourse | null> {
    try {
      return await Course.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find course', error);
      throw error;
    }
  }

  static async findBySlug(slug: string, tenantId: string): Promise<ICourse | null> {
    try {
      return await Course.findOne({ slug, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find course by slug', error);
      throw error;
    }
  }

  static async findByProvider(
    providerId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourse[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Course.find({ providerId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Course.countDocuments({ providerId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find courses by provider', error);
      throw error;
    }
  }

  static async findPublished(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourse[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Course.find({ status: 'PUBLISHED', tenantId, deletedAt: null })
          .sort({ rating: -1 })
          .skip(skip)
          .limit(limit),
        Course.countDocuments({ status: 'PUBLISHED', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find published courses', error);
      throw error;
    }
  }

  static async findByCategory(
    category: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourse[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Course.find({ category, status: 'PUBLISHED', tenantId, deletedAt: null })
          .sort({ rating: -1 })
          .skip(skip)
          .limit(limit),
        Course.countDocuments({ category, status: 'PUBLISHED', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find courses by category', error);
      throw error;
    }
  }

  static async searchCourses(
    query: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourse[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const searchQuery = {
        $or: [{ title: { $regex: query, $options: 'i' } }, { description: { $regex: query, $options: 'i' } }],
        status: 'PUBLISHED',
        tenantId,
        deletedAt: null,
      };

      const [data, total] = await Promise.all([
        Course.find(searchQuery)
          .sort({ rating: -1 })
          .skip(skip)
          .limit(limit),
        Course.countDocuments(searchQuery),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to search courses', error);
      throw error;
    }
  }

  static async findByLevel(
    level: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourse[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Course.find({ level, status: 'PUBLISHED', tenantId, deletedAt: null })
          .sort({ enrollmentCount: -1 })
          .skip(skip)
          .limit(limit),
        Course.countDocuments({ level, status: 'PUBLISHED', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find courses by level', error);
      throw error;
    }
  }

  static async getFeaturedCourses(tenantId: string, limit: number = 10): Promise<ICourse[]> {
    try {
      return await Course.find({ status: 'PUBLISHED', tenantId, deletedAt: null })
        .sort({ rating: -1, enrollmentCount: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get featured courses', error);
      throw error;
    }
  }

  static async getTrendingCourses(tenantId: string, limit: number = 10): Promise<ICourse[]> {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      return await Course.find({
        status: 'PUBLISHED',
        tenantId,
        deletedAt: null,
        createdAt: { $gte: thirtyDaysAgo },
      })
        .sort({ enrollmentCount: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get trending courses', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<ICourse>): Promise<ICourse | null> {
    try {
      return await Course.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update course', error);
      throw error;
    }
  }

  static async incrementEnrollments(id: string, tenantId: string): Promise<ICourse | null> {
    try {
      return await Course.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { enrollmentCount: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment enrollments', error);
      throw error;
    }
  }

  static async incrementCompletions(id: string, tenantId: string): Promise<ICourse | null> {
    try {
      return await Course.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { completionCount: 1 }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment completions', error);
      throw error;
    }
  }

  static async updateRating(id: string, tenantId: string, rating: number): Promise<ICourse | null> {
    try {
      return await Course.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { rating, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update rating', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ICourse | null> {
    try {
      return await Course.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete course', error);
      throw error;
    }
  }

  static async getAllCourses(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourse[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Course.find({ tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Course.countDocuments({ tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to get all courses', error);
      throw error;
    }
  }
}

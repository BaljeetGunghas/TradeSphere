import CourseReview, { ICourseReview } from '../models/CourseReview.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CourseReviewRepository');

export default class CourseReviewRepository {
  static async create(data: Partial<ICourseReview>): Promise<ICourseReview> {
    try {
      return await CourseReview.create(data);
    } catch (error) {
      logger.error('Failed to create course review', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICourseReview | null> {
    try {
      return await CourseReview.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find course review', error);
      throw error;
    }
  }

  static async findByCourse(
    courseId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourseReview[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CourseReview.find({ courseId, status: 'APPROVED', tenantId, deletedAt: null })
          .sort({ rating: -1, createdAt: -1 })
          .skip(skip)
          .limit(limit),
        CourseReview.countDocuments({ courseId, status: 'APPROVED', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find reviews by course', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourseReview[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CourseReview.find({ clientId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        CourseReview.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find reviews by client', error);
      throw error;
    }
  }

  static async getPendingReviews(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICourseReview[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CourseReview.find({ status: 'PENDING', tenantId, deletedAt: null })
          .sort({ createdAt: 1 })
          .skip(skip)
          .limit(limit),
        CourseReview.countDocuments({ status: 'PENDING', tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to get pending reviews', error);
      throw error;
    }
  }

  static async getCourseAverageRating(
    courseId: string,
    tenantId: string
  ): Promise<number> {
    try {
      const result = await CourseReview.aggregate([
        {
          $match: {
            courseId,
            status: 'APPROVED',
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            avgRating: { $avg: '$rating' },
          },
        },
      ]);

      return result[0]?.avgRating || 0;
    } catch (error) {
      logger.error('Failed to get course average rating', error);
      throw error;
    }
  }

  static async getReviewStats(courseId: string, tenantId: string): Promise<any> {
    try {
      const result = await CourseReview.aggregate([
        {
          $match: {
            courseId,
            status: 'APPROVED',
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalReviews: { $sum: 1 },
            avgRating: { $avg: '$rating' },
            verifiedReviews: {
              $sum: { $cond: ['$verified', 1, 0] },
            },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get review stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICourseReview>
  ): Promise<ICourseReview | null> {
    try {
      return await CourseReview.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update review', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ICourseReview | null> {
    try {
      return await CourseReview.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete review', error);
      throw error;
    }
  }
}

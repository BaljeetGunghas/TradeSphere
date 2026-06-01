import { Request, Response, NextFunction } from 'express';
import LearningService from '../services/learning.service.js';
import { createLogger } from '../utils/logger.js';
import {
  createCourseSchema,
  createModuleSchema,
  createLessonSchema,
  createQuizSchema,
  createQuestionSchema,
  enrollCourseSchema,
  submitQuizSchema,
  createReviewSchema,
} from '../validators/learning.validator.js';

const logger = createLogger('LearningController');

export default class LearningController {
  static async createCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createCourseSchema.parse(req.body);
      const course = await LearningService.createCourse({
        ...data,
        providerId: req.userId,
        status: 'DRAFT',
        tenantId: req.tenantId,
      });

      res.status(201).json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const course = await LearningService.getCourseById(id, req.tenantId);

      if (!course) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Course not found' },
        });
      }

      res.json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPublishedCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = req.query;
      const result = await LearningService.getPublishedCourses(
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCoursesByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { category, page, limit } = req.query;
      const result = await LearningService.getCoursesByCategory(
        category as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async searchCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, page, limit } = req.query;
      const result = await LearningService.searchCourses(
        q as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getFeaturedCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await LearningService.getFeaturedCourses(req.tenantId);
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTrendingCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await LearningService.getTrendingCourses(req.tenantId);
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async enrollCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { courseId } = enrollCourseSchema.parse(req.body);
      const course = await LearningService.getCourseById(courseId, req.tenantId);

      if (!course) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Course not found' },
        });
      }

      const progress = await LearningService.enrollCourse(courseId, req.userId, course.providerId, req.tenantId);

      res.status(201).json({
        success: true,
        data: progress,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getClientDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const dashboard = await LearningService.getClientDashboard(req.userId, req.tenantId);

      res.json({
        success: true,
        data: dashboard,
      });
    } catch (error) {
      next(error);
    }
  }

  static async startQuiz(req: Request, res: Response, next: NextFunction) {
    try {
      const { quizId, courseId } = req.body;
      const attempt = await LearningService.startQuizAttempt(quizId, courseId, req.userId, req.userId, req.tenantId);

      res.status(201).json({
        success: true,
        data: attempt,
      });
    } catch (error) {
      next(error);
    }
  }

  static async submitQuiz(req: Request, res: Response, next: NextFunction) {
    try {
      const { attemptId, answers } = submitQuizSchema.parse(req.body);
      const result = await LearningService.submitQuizAttempt(attemptId, req.tenantId, answers);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async completeCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { progressId } = req.body;
      const progress = await LearningService.completeCourse(progressId, req.tenantId);

      res.json({
        success: true,
        data: progress,
      });
    } catch (error) {
      next(error);
    }
  }

  static async generateCertificate(req: Request, res: Response, next: NextFunction) {
    try {
      const { progressId, type } = req.body;
      const certificate = await LearningService.generateCertificate(progressId, req.tenantId, type);

      res.status(201).json({
        success: true,
        data: certificate,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createReview(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createReviewSchema.parse(req.body);
      const review = await LearningService.createReview(
        data.courseId,
        req.userId,
        data.rating,
        data.title || '',
        data.content || '',
        req.tenantId
      );

      res.status(201).json({
        success: true,
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getClientStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await LearningService.getClientStats(req.userId, req.tenantId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

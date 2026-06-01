import Quiz, { IQuiz } from '../models/Quiz.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('QuizRepository');

export default class QuizRepository {
  static async create(data: Partial<IQuiz>): Promise<IQuiz> {
    try {
      return await Quiz.create(data);
    } catch (error) {
      logger.error('Failed to create quiz', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IQuiz | null> {
    try {
      return await Quiz.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find quiz', error);
      throw error;
    }
  }

  static async findByCourse(
    courseId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IQuiz[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Quiz.find({ courseId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Quiz.countDocuments({ courseId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find quizzes by course', error);
      throw error;
    }
  }

  static async findByModule(
    moduleId: string,
    tenantId: string
  ): Promise<IQuiz[]> {
    try {
      return await Quiz.find({ moduleId, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find quizzes by module', error);
      throw error;
    }
  }

  static async findByLesson(
    lessonId: string,
    tenantId: string
  ): Promise<IQuiz | null> {
    try {
      return await Quiz.findOne({ lessonId, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find quiz by lesson', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<IQuiz>): Promise<IQuiz | null> {
    try {
      return await Quiz.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update quiz', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IQuiz | null> {
    try {
      return await Quiz.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete quiz', error);
      throw error;
    }
  }
}

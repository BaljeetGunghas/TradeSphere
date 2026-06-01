import QuizAttempt, { IQuizAttempt } from '../models/QuizAttempt.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('QuizAttemptRepository');

export default class QuizAttemptRepository {
  static async create(data: Partial<IQuizAttempt>): Promise<IQuizAttempt> {
    try {
      return await QuizAttempt.create(data);
    } catch (error) {
      logger.error('Failed to create quiz attempt', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IQuizAttempt | null> {
    try {
      return await QuizAttempt.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find quiz attempt', error);
      throw error;
    }
  }

  static async findByQuizAndClient(
    quizId: string,
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IQuizAttempt[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        QuizAttempt.find({ quizId, clientId, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        QuizAttempt.countDocuments({ quizId, clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find quiz attempts', error);
      throw error;
    }
  }

  static async findByCourse(
    courseId: string,
    clientId: string,
    tenantId: string
  ): Promise<IQuizAttempt[]> {
    try {
      return await QuizAttempt.find({
        courseId,
        clientId,
        tenantId,
        status: 'COMPLETED',
        deletedAt: null,
      }).sort({ createdAt: -1 });
    } catch (error) {
      logger.error('Failed to find course quiz attempts', error);
      throw error;
    }
  }

  static async getLatestAttempt(
    quizId: string,
    clientId: string,
    tenantId: string
  ): Promise<IQuizAttempt | null> {
    try {
      return await QuizAttempt.findOne({
        quizId,
        clientId,
        tenantId,
        deletedAt: null,
      }).sort({ createdAt: -1 });
    } catch (error) {
      logger.error('Failed to get latest attempt', error);
      throw error;
    }
  }

  static async getClientQuizStats(
    clientId: string,
    tenantId: string
  ): Promise<any> {
    try {
      const result = await QuizAttempt.aggregate([
        {
          $match: {
            clientId,
            tenantId,
            status: 'COMPLETED',
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalAttempts: { $sum: 1 },
            quizzesPassed: {
              $sum: { $cond: ['$passed', 1, 0] },
            },
            avgScore: { $avg: '$scorePercent' },
            totalTimeSpent: { $sum: '$timeSpent' },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get client quiz stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IQuizAttempt>
  ): Promise<IQuizAttempt | null> {
    try {
      return await QuizAttempt.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update quiz attempt', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IQuizAttempt | null> {
    try {
      return await QuizAttempt.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete quiz attempt', error);
      throw error;
    }
  }
}

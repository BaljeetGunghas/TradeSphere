import Question, { IQuestion } from '../models/Question.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('QuestionRepository');

export default class QuestionRepository {
  static async create(data: Partial<IQuestion>): Promise<IQuestion> {
    try {
      return await Question.create(data);
    } catch (error) {
      logger.error('Failed to create question', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<IQuestion | null> {
    try {
      return await Question.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find question', error);
      throw error;
    }
  }

  static async findByQuiz(
    quizId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: IQuestion[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Question.find({ quizId, tenantId, deletedAt: null })
          .sort({ order: 1 })
          .skip(skip)
          .limit(limit),
        Question.countDocuments({ quizId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find questions by quiz', error);
      throw error;
    }
  }

  static async findRandomByQuiz(
    quizId: string,
    tenantId: string,
    count: number = 10
  ): Promise<IQuestion[]> {
    try {
      return await Question.aggregate([
        { $match: { quizId, tenantId, deletedAt: null } },
        { $sample: { size: count } },
      ]);
    } catch (error) {
      logger.error('Failed to find random questions', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<IQuestion>
  ): Promise<IQuestion | null> {
    try {
      return await Question.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update question', error);
      throw error;
    }
  }

  static async bulkCreate(questions: Partial<IQuestion>[]): Promise<IQuestion[]> {
    try {
      return await Question.insertMany(questions);
    } catch (error) {
      logger.error('Failed to bulk create questions', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<IQuestion | null> {
    try {
      return await Question.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete question', error);
      throw error;
    }
  }
}

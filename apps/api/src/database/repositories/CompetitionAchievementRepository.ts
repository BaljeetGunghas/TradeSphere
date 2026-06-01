import CompetitionAchievement, {
  ICompetitionAchievement,
} from '../models/CompetitionAchievement.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CompetitionAchievementRepository');

export default class CompetitionAchievementRepository {
  static async create(
    data: Partial<ICompetitionAchievement>
  ): Promise<ICompetitionAchievement> {
    try {
      return await CompetitionAchievement.create(data);
    } catch (error) {
      logger.error('Failed to create achievement', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICompetitionAchievement | null> {
    try {
      return await CompetitionAchievement.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find achievement', error);
      throw error;
    }
  }

  static async findByCompetitionAndClient(
    competitionId: string,
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionAchievement[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionAchievement.find({
          competitionId,
          clientId,
          tenantId,
          deletedAt: null,
        })
          .sort({ unlockedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionAchievement.countDocuments({
          competitionId,
          clientId,
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find achievements by client', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionAchievement[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionAchievement.find({ clientId, tenantId, deletedAt: null })
          .sort({ unlockedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionAchievement.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find client achievements', error);
      throw error;
    }
  }

  static async findByType(
    achievementType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionAchievement[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionAchievement.find({ achievementType, tenantId, deletedAt: null })
          .sort({ unlockedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionAchievement.countDocuments({ achievementType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find achievements by type', error);
      throw error;
    }
  }

  static async findByTier(
    tier: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionAchievement[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionAchievement.find({ tier, tenantId, deletedAt: null })
          .sort({ unlockedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionAchievement.countDocuments({ tier, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find achievements by tier', error);
      throw error;
    }
  }

  static async getClientAchievements(
    clientId: string,
    tenantId: string
  ): Promise<ICompetitionAchievement[]> {
    try {
      return await CompetitionAchievement.find({
        clientId,
        tenantId,
        deletedAt: null,
      }).sort({ tier: 1, unlockedAt: -1 });
    } catch (error) {
      logger.error('Failed to get client achievements', error);
      throw error;
    }
  }

  static async getAchievementProgress(
    clientId: string,
    competitionId: string,
    tenantId: string
  ): Promise<any> {
    try {
      const result = await CompetitionAchievement.aggregate([
        {
          $match: {
            clientId,
            competitionId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$tier',
            count: { $sum: 1 },
            totalPoints: { $sum: '$points' },
            avgProgress: { $avg: '$progress' },
          },
        },
      ]);

      return result;
    } catch (error) {
      logger.error('Failed to get achievement progress', error);
      throw error;
    }
  }

  static async getAchievementStats(competitionId: string, tenantId: string): Promise<any> {
    try {
      const result = await CompetitionAchievement.aggregate([
        {
          $match: {
            competitionId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$achievementType',
            count: { $sum: 1 },
            avgPoints: { $avg: '$points' },
            unlockedCount: {
              $sum: {
                $cond: [{ $lt: ['$progress', '$progressTarget'] }, 0, 1],
              },
            },
          },
        },
      ]);

      return result;
    } catch (error) {
      logger.error('Failed to get achievement stats', error);
      throw error;
    }
  }

  static async checkAchievementExists(
    clientId: string,
    competitionId: string,
    achievementType: string,
    tenantId: string
  ): Promise<ICompetitionAchievement | null> {
    try {
      return await CompetitionAchievement.findOne({
        clientId,
        competitionId,
        achievementType,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to check achievement exists', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICompetitionAchievement>
  ): Promise<ICompetitionAchievement | null> {
    try {
      return await CompetitionAchievement.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update achievement', error);
      throw error;
    }
  }

  static async updateProgress(
    id: string,
    tenantId: string,
    progress: number
  ): Promise<ICompetitionAchievement | null> {
    try {
      return await CompetitionAchievement.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { progress, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update progress', error);
      throw error;
    }
  }

  static async bulkCreate(
    achievements: Partial<ICompetitionAchievement>[]
  ): Promise<ICompetitionAchievement[]> {
    try {
      return await CompetitionAchievement.insertMany(achievements);
    } catch (error) {
      logger.error('Failed to bulk create achievements', error);
      throw error;
    }
  }

  static async softDelete(
    id: string,
    tenantId: string
  ): Promise<ICompetitionAchievement | null> {
    try {
      return await CompetitionAchievement.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete achievement', error);
      throw error;
    }
  }
}

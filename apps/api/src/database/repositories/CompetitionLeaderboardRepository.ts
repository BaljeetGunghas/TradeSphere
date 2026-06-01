import CompetitionLeaderboard, {
  ICompetitionLeaderboard,
} from '../models/CompetitionLeaderboard.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CompetitionLeaderboardRepository');

export default class CompetitionLeaderboardRepository {
  static async create(
    data: Partial<ICompetitionLeaderboard>
  ): Promise<ICompetitionLeaderboard> {
    try {
      return await CompetitionLeaderboard.create(data);
    } catch (error) {
      logger.error('Failed to create leaderboard entry', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICompetitionLeaderboard | null> {
    try {
      return await CompetitionLeaderboard.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find leaderboard entry', error);
      throw error;
    }
  }

  static async findByCompetitionAndPeriod(
    competitionId: string,
    period: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionLeaderboard[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionLeaderboard.find({
          competitionId,
          period,
          tenantId,
          deletedAt: null,
        })
          .sort({ rank: 1 })
          .skip(skip)
          .limit(limit),
        CompetitionLeaderboard.countDocuments({
          competitionId,
          period,
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find leaderboard by period', error);
      throw error;
    }
  }

  static async findByClientAndCompetition(
    clientId: string,
    competitionId: string,
    tenantId: string
  ): Promise<ICompetitionLeaderboard[]> {
    try {
      return await CompetitionLeaderboard.find({
        clientId,
        competitionId,
        tenantId,
        deletedAt: null,
      }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to find client leaderboard entries', error);
      throw error;
    }
  }

  static async getLatestByClientAndPeriod(
    clientId: string,
    competitionId: string,
    period: string,
    tenantId: string
  ): Promise<ICompetitionLeaderboard | null> {
    try {
      return await CompetitionLeaderboard.findOne({
        clientId,
        competitionId,
        period,
        tenantId,
        deletedAt: null,
      }).sort({ date: -1 });
    } catch (error) {
      logger.error('Failed to get latest leaderboard entry', error);
      throw error;
    }
  }

  static async getTop10ByPeriod(
    competitionId: string,
    period: string,
    tenantId: string
  ): Promise<ICompetitionLeaderboard[]> {
    try {
      return await CompetitionLeaderboard.find({
        competitionId,
        period,
        tenantId,
        deletedAt: null,
      })
        .sort({ rank: 1 })
        .limit(10);
    } catch (error) {
      logger.error('Failed to get top 10', error);
      throw error;
    }
  }

  static async getHistoryByClient(
    clientId: string,
    competitionId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionLeaderboard[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionLeaderboard.find({
          clientId,
          competitionId,
          tenantId,
          deletedAt: null,
        })
          .sort({ date: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionLeaderboard.countDocuments({
          clientId,
          competitionId,
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to get history by client', error);
      throw error;
    }
  }

  static async getBestRankings(
    clientId: string,
    competitionId: string,
    tenantId: string
  ): Promise<any> {
    try {
      const result = await CompetitionLeaderboard.aggregate([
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
            _id: '$period',
            bestRank: { $min: '$rank' },
            bestScore: { $max: '$score' },
            highestPnL: { $max: '$pnL' },
            bestConsistency: { $max: '$consistency' },
          },
        },
      ]);

      return result;
    } catch (error) {
      logger.error('Failed to get best rankings', error);
      throw error;
    }
  }

  static async getLeaderboardStats(competitionId: string, tenantId: string): Promise<any> {
    try {
      const result = await CompetitionLeaderboard.aggregate([
        {
          $match: {
            competitionId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$period',
            totalEntries: { $sum: 1 },
            avgPnL: { $avg: '$pnL' },
            avgWinRate: { $avg: '$winRate' },
            maxScore: { $max: '$score' },
            minScore: { $min: '$score' },
          },
        },
      ]);

      return result;
    } catch (error) {
      logger.error('Failed to get leaderboard stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICompetitionLeaderboard>
  ): Promise<ICompetitionLeaderboard | null> {
    try {
      return await CompetitionLeaderboard.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update leaderboard entry', error);
      throw error;
    }
  }

  static async bulkCreate(
    entries: Partial<ICompetitionLeaderboard>[]
  ): Promise<ICompetitionLeaderboard[]> {
    try {
      return await CompetitionLeaderboard.insertMany(entries);
    } catch (error) {
      logger.error('Failed to bulk create leaderboard entries', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ICompetitionLeaderboard | null> {
    try {
      return await CompetitionLeaderboard.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete leaderboard entry', error);
      throw error;
    }
  }
}

import Leaderboard, { ILeaderboard } from '../models/Leaderboard.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('LeaderboardRepository');

export default class LeaderboardRepository {
  static async create(data: Partial<ILeaderboard>): Promise<ILeaderboard> {
    try {
      return await Leaderboard.create(data);
    } catch (error) {
      logger.error('Failed to create leaderboard entry', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ILeaderboard | null> {
    try {
      return await Leaderboard.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find leaderboard entry', error);
      throw error;
    }
  }

  static async findByTypeAndPeriod(type: string, period: string, tenantId: string, limit: number = 100): Promise<ILeaderboard[]> {
    try {
      return await Leaderboard.find({
        leaderboardType: type,
        period,
        tenantId,
        isActive: true,
        deletedAt: null,
      })
        .sort({ rank: 1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to find leaderboard by type and period', error);
      throw error;
    }
  }

  static async findClientRank(clientId: string, type: string, period: string, tenantId: string): Promise<ILeaderboard | null> {
    try {
      return await Leaderboard.findOne({
        clientId,
        leaderboardType: type,
        period,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find client rank', error);
      throw error;
    }
  }

  static async findProviderRank(providerId: string, type: string, period: string, tenantId: string): Promise<ILeaderboard | null> {
    try {
      return await Leaderboard.findOne({
        providerId,
        leaderboardType: type,
        period,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find provider rank', error);
      throw error;
    }
  }

  static async getTopRanks(type: string, period: string, tenantId: string, limit: number = 10): Promise<ILeaderboard[]> {
    try {
      return await Leaderboard.find({
        leaderboardType: type,
        period,
        tenantId,
        isActive: true,
        deletedAt: null,
      })
        .sort({ rank: 1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get top ranks', error);
      throw error;
    }
  }

  static async getRankAroundClient(clientId: string, type: string, period: string, tenantId: string, range: number = 5): Promise<ILeaderboard[]> {
    try {
      const clientRank = await this.findClientRank(clientId, type, period, tenantId);
      if (!clientRank) return [];

      return await Leaderboard.find({
        leaderboardType: type,
        period,
        tenantId,
        rank: { $gte: Math.max(1, clientRank.rank - range), $lte: clientRank.rank + range },
        deletedAt: null,
      }).sort({ rank: 1 });
    } catch (error) {
      logger.error('Failed to get ranks around client', error);
      throw error;
    }
  }

  static async getClientLeaderboards(clientId: string, tenantId: string): Promise<ILeaderboard[]> {
    try {
      return await Leaderboard.find({
        clientId,
        tenantId,
        isActive: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to get client leaderboards', error);
      throw error;
    }
  }

  static async getProviderLeaderboards(providerId: string, tenantId: string): Promise<ILeaderboard[]> {
    try {
      return await Leaderboard.find({
        providerId,
        tenantId,
        isActive: true,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to get provider leaderboards', error);
      throw error;
    }
  }

  static async update(id: string, tenantId: string, data: Partial<ILeaderboard>): Promise<ILeaderboard | null> {
    try {
      return await Leaderboard.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update leaderboard', error);
      throw error;
    }
  }

  static async updateRanks(type: string, period: string, tenantId: string, entries: Array<{ _id: string; rank: number; rankChange?: number }>): Promise<number> {
    try {
      let updated = 0;
      for (const entry of entries) {
        await Leaderboard.updateOne(
          { _id: entry._id, tenantId, deletedAt: null },
          { rank: entry.rank, rankChange: entry.rankChange, updatedAt: new Date() }
        );
        updated++;
      }
      return updated;
    } catch (error) {
      logger.error('Failed to update ranks', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ILeaderboard | null> {
    try {
      return await Leaderboard.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete leaderboard', error);
      throw error;
    }
  }

  static async bulkCreate(entries: Partial<ILeaderboard>[]): Promise<ILeaderboard[]> {
    try {
      return await Leaderboard.insertMany(entries);
    } catch (error) {
      logger.error('Failed to bulk create leaderboard entries', error);
      throw error;
    }
  }

  static async getLeaderboardStats(type: string, period: string, tenantId: string): Promise<any> {
    try {
      const result = await Leaderboard.aggregate([
        {
          $match: {
            leaderboardType: type,
            period,
            tenantId,
            isActive: true,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalParticipants: { $sum: 1 },
            avgScore: { $avg: '$score' },
            maxScore: { $max: '$score' },
            minScore: { $min: '$score' },
            avgReturn: { $avg: '$returnPercentage' },
            avgConsistency: { $avg: '$consistencyScore' },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get leaderboard stats', error);
      throw error;
    }
  }
}

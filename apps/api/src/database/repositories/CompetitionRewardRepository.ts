import CompetitionReward, { ICompetitionReward } from '../models/CompetitionReward.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CompetitionRewardRepository');

export default class CompetitionRewardRepository {
  static async create(data: Partial<ICompetitionReward>): Promise<ICompetitionReward> {
    try {
      return await CompetitionReward.create(data);
    } catch (error) {
      logger.error('Failed to create reward', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICompetitionReward | null> {
    try {
      return await CompetitionReward.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find reward', error);
      throw error;
    }
  }

  static async findByCompetitionAndClient(
    competitionId: string,
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionReward[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionReward.find({
          competitionId,
          clientId,
          tenantId,
          deletedAt: null,
        })
          .sort({ earnedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionReward.countDocuments({
          competitionId,
          clientId,
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find rewards by client', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionReward[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionReward.find({ clientId, tenantId, deletedAt: null })
          .sort({ earnedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionReward.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find client rewards', error);
      throw error;
    }
  }

  static async findByType(
    rewardType: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionReward[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionReward.find({ rewardType, tenantId, deletedAt: null })
          .sort({ earnedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionReward.countDocuments({ rewardType, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find rewards by type', error);
      throw error;
    }
  }

  static async findPendingPrizes(
    competitionId: string,
    tenantId: string
  ): Promise<ICompetitionReward[]> {
    try {
      return await CompetitionReward.find({
        competitionId,
        rewardType: 'PRIZE',
        'prize.status': 'PENDING',
        tenantId,
        deletedAt: null,
      }).sort({ earnedAt: -1 });
    } catch (error) {
      logger.error('Failed to find pending prizes', error);
      throw error;
    }
  }

  static async getClientBadges(clientId: string, tenantId: string): Promise<ICompetitionReward[]> {
    try {
      return await CompetitionReward.find({
        clientId,
        rewardType: 'BADGE',
        tenantId,
        deletedAt: null,
      }).sort({ earnedAt: -1 });
    } catch (error) {
      logger.error('Failed to get client badges', error);
      throw error;
    }
  }

  static async getClientPoints(clientId: string, tenantId: string): Promise<number> {
    try {
      const result = await CompetitionReward.aggregate([
        {
          $match: {
            clientId,
            rewardType: 'POINTS',
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalPoints: { $sum: '$points' },
          },
        },
      ]);

      return result[0]?.totalPoints || 0;
    } catch (error) {
      logger.error('Failed to get client points', error);
      throw error;
    }
  }

  static async getRewardStats(competitionId: string, tenantId: string): Promise<any> {
    try {
      const result = await CompetitionReward.aggregate([
        {
          $match: {
            competitionId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: '$rewardType',
            count: { $sum: 1 },
            totalPoints: { $sum: '$points' },
            totalPrizeAmount: {
              $sum: { $cond: ['$prize.amount', '$prize.amount', 0] },
            },
          },
        },
      ]);

      return result;
    } catch (error) {
      logger.error('Failed to get reward stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICompetitionReward>
  ): Promise<ICompetitionReward | null> {
    try {
      return await CompetitionReward.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update reward', error);
      throw error;
    }
  }

  static async claimPrize(
    id: string,
    tenantId: string
  ): Promise<ICompetitionReward | null> {
    try {
      return await CompetitionReward.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          'prize.status': 'CLAIMED',
          'prize.claimedAt': new Date(),
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to claim prize', error);
      throw error;
    }
  }

  static async bulkCreate(rewards: Partial<ICompetitionReward>[]): Promise<ICompetitionReward[]> {
    try {
      return await CompetitionReward.insertMany(rewards);
    } catch (error) {
      logger.error('Failed to bulk create rewards', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ICompetitionReward | null> {
    try {
      return await CompetitionReward.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete reward', error);
      throw error;
    }
  }
}

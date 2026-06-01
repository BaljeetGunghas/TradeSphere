import CompetitionParticipant, {
  ICompetitionParticipant,
} from '../models/CompetitionParticipant.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CompetitionParticipantRepository');

export default class CompetitionParticipantRepository {
  static async create(data: Partial<ICompetitionParticipant>): Promise<ICompetitionParticipant> {
    try {
      return await CompetitionParticipant.create(data);
    } catch (error) {
      logger.error('Failed to create competition participant', error);
      throw error;
    }
  }

  static async findById(
    id: string,
    tenantId: string
  ): Promise<ICompetitionParticipant | null> {
    try {
      return await CompetitionParticipant.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find competition participant', error);
      throw error;
    }
  }

  static async findByCompetitionAndClient(
    competitionId: string,
    clientId: string,
    tenantId: string
  ): Promise<ICompetitionParticipant | null> {
    try {
      return await CompetitionParticipant.findOne({
        competitionId,
        clientId,
        tenantId,
        deletedAt: null,
      });
    } catch (error) {
      logger.error('Failed to find participant', error);
      throw error;
    }
  }

  static async findByCompetition(
    competitionId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionParticipant[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionParticipant.find({
          competitionId,
          tenantId,
          deletedAt: null,
        })
          .sort({ totalPnL: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionParticipant.countDocuments({
          competitionId,
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find participants by competition', error);
      throw error;
    }
  }

  static async findByClient(
    clientId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionParticipant[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionParticipant.find({ clientId, tenantId, deletedAt: null })
          .sort({ joinedAt: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionParticipant.countDocuments({ clientId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find participants by client', error);
      throw error;
    }
  }

  static async getLeaderboard(
    competitionId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetitionParticipant[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        CompetitionParticipant.find({
          competitionId,
          status: 'ACTIVE',
          tenantId,
          deletedAt: null,
        })
          .sort({ totalPnL: -1 })
          .skip(skip)
          .limit(limit),
        CompetitionParticipant.countDocuments({
          competitionId,
          status: 'ACTIVE',
          tenantId,
          deletedAt: null,
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to get leaderboard', error);
      throw error;
    }
  }

  static async getTopPerformers(
    competitionId: string,
    tenantId: string,
    limit: number = 10
  ): Promise<ICompetitionParticipant[]> {
    try {
      return await CompetitionParticipant.find({
        competitionId,
        status: 'ACTIVE',
        tenantId,
        deletedAt: null,
      })
        .sort({ totalPnL: -1 })
        .limit(limit);
    } catch (error) {
      logger.error('Failed to get top performers', error);
      throw error;
    }
  }

  static async getParticipantStats(competitionId: string, tenantId: string): Promise<any> {
    try {
      const result = await CompetitionParticipant.aggregate([
        {
          $match: {
            competitionId,
            tenantId,
            deletedAt: null,
          },
        },
        {
          $group: {
            _id: null,
            totalParticipants: { $sum: 1 },
            avgPnL: { $avg: '$totalPnL' },
            maxPnL: { $max: '$totalPnL' },
            minPnL: { $min: '$totalPnL' },
            avgWinRate: { $avg: '$winRate' },
            totalTrades: { $sum: '$totalTrades' },
            avgTrades: { $avg: '$totalTrades' },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get participant stats', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICompetitionParticipant>
  ): Promise<ICompetitionParticipant | null> {
    try {
      return await CompetitionParticipant.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update participant', error);
      throw error;
    }
  }

  static async updateMetrics(
    id: string,
    tenantId: string,
    metrics: Partial<ICompetitionParticipant>
  ): Promise<ICompetitionParticipant | null> {
    try {
      return await CompetitionParticipant.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          ...metrics,
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update metrics', error);
      throw error;
    }
  }

  static async disqualify(
    id: string,
    tenantId: string,
    reason: string
  ): Promise<ICompetitionParticipant | null> {
    try {
      return await CompetitionParticipant.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          status: 'DISQUALIFIED',
          disqualificationReason: reason,
          disqualifiedAt: new Date(),
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to disqualify participant', error);
      throw error;
    }
  }

  static async withdraw(
    id: string,
    tenantId: string
  ): Promise<ICompetitionParticipant | null> {
    try {
      return await CompetitionParticipant.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        {
          status: 'WITHDRAWN',
          withdrawnAt: new Date(),
          updatedAt: new Date(),
        },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to withdraw participant', error);
      throw error;
    }
  }

  static async softDelete(
    id: string,
    tenantId: string
  ): Promise<ICompetitionParticipant | null> {
    try {
      return await CompetitionParticipant.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete participant', error);
      throw error;
    }
  }
}

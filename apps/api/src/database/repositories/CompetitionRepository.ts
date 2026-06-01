import Competition, { ICompetition } from '../models/Competition.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('CompetitionRepository');

export default class CompetitionRepository {
  static async create(data: Partial<ICompetition>): Promise<ICompetition> {
    try {
      return await Competition.create(data);
    } catch (error) {
      logger.error('Failed to create competition', error);
      throw error;
    }
  }

  static async findById(id: string, tenantId: string): Promise<ICompetition | null> {
    try {
      return await Competition.findOne({ _id: id, tenantId, deletedAt: null });
    } catch (error) {
      logger.error('Failed to find competition', error);
      throw error;
    }
  }

  static async findByType(
    type: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Competition.find({ type, tenantId, deletedAt: null })
          .sort({ startDate: -1 })
          .skip(skip)
          .limit(limit),
        Competition.countDocuments({ type, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find competitions by type', error);
      throw error;
    }
  }

  static async findByStatus(
    status: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Competition.find({ status, tenantId, deletedAt: null })
          .sort({ startDate: -1 })
          .skip(skip)
          .limit(limit),
        Competition.countDocuments({ status, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find competitions by status', error);
      throw error;
    }
  }

  static async findByCreator(
    createdBy: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Competition.find({ createdBy, tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Competition.countDocuments({ createdBy, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find competitions by creator', error);
      throw error;
    }
  }

  static async findByProvider(
    providerId: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Competition.find({ providerId, tenantId, deletedAt: null })
          .sort({ startDate: -1 })
          .skip(skip)
          .limit(limit),
        Competition.countDocuments({ providerId, tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find competitions by provider', error);
      throw error;
    }
  }

  static async findActive(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const now = new Date();
      const [data, total] = await Promise.all([
        Competition.find({
          status: 'ONGOING',
          tenantId,
          deletedAt: null,
          startDate: { $lte: now },
          endDate: { $gte: now },
        })
          .sort({ startDate: -1 })
          .skip(skip)
          .limit(limit),
        Competition.countDocuments({
          status: 'ONGOING',
          tenantId,
          deletedAt: null,
          startDate: { $lte: now },
          endDate: { $gte: now },
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find active competitions', error);
      throw error;
    }
  }

  static async findUpcoming(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const now = new Date();
      const [data, total] = await Promise.all([
        Competition.find({
          status: 'UPCOMING',
          tenantId,
          deletedAt: null,
          startDate: { $gt: now },
        })
          .sort({ startDate: 1 })
          .skip(skip)
          .limit(limit),
        Competition.countDocuments({
          status: 'UPCOMING',
          tenantId,
          deletedAt: null,
          startDate: { $gt: now },
        }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find upcoming competitions', error);
      throw error;
    }
  }

  static async update(
    id: string,
    tenantId: string,
    data: Partial<ICompetition>
  ): Promise<ICompetition | null> {
    try {
      return await Competition.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { ...data, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update competition', error);
      throw error;
    }
  }

  static async updateStatus(
    id: string,
    tenantId: string,
    status: string
  ): Promise<ICompetition | null> {
    try {
      return await Competition.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { status, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update competition status', error);
      throw error;
    }
  }

  static async incrementParticipants(
    id: string,
    tenantId: string,
    increment: number = 1
  ): Promise<ICompetition | null> {
    try {
      return await Competition.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { participantCount: increment }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to increment participants', error);
      throw error;
    }
  }

  static async updatePrizePool(
    id: string,
    tenantId: string,
    amount: number
  ): Promise<ICompetition | null> {
    try {
      return await Competition.findOneAndUpdate(
        { _id: id, tenantId, deletedAt: null },
        { $inc: { totalPrizePool: amount }, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to update prize pool', error);
      throw error;
    }
  }

  static async getCompetitionStats(tenantId: string): Promise<any> {
    try {
      const result = await Competition.aggregate([
        {
          $match: { tenantId, deletedAt: null },
        },
        {
          $group: {
            _id: null,
            totalCompetitions: { $sum: 1 },
            activeCompetitions: {
              $sum: { $cond: [{ $eq: ['$status', 'ONGOING'] }, 1, 0] },
            },
            totalParticipants: { $sum: '$participantCount' },
            totalPrizePool: { $sum: '$totalPrizePool' },
            avgPrizePool: { $avg: '$totalPrizePool' },
          },
        },
      ]);

      return result[0] || {};
    } catch (error) {
      logger.error('Failed to get competition stats', error);
      throw error;
    }
  }

  static async softDelete(id: string, tenantId: string): Promise<ICompetition | null> {
    try {
      return await Competition.findOneAndUpdate(
        { _id: id, tenantId },
        { deletedAt: new Date(), updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error('Failed to delete competition', error);
      throw error;
    }
  }

  static async findAll(
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{ data: ICompetition[]; total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [data, total] = await Promise.all([
        Competition.find({ tenantId, deletedAt: null })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Competition.countDocuments({ tenantId, deletedAt: null }),
      ]);
      return { data, total };
    } catch (error) {
      logger.error('Failed to find all competitions', error);
      throw error;
    }
  }
}

import ProviderClientMapping, { IProviderClientMapping } from '../models/ProviderClientMapping.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class ProviderClientMappingRepository {
  async create(data: Partial<IProviderClientMapping>): Promise<IProviderClientMapping> {
    const mapping = new ProviderClientMapping(data);
    return mapping.save();
  }

  async findById(id: string): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findById(id).where('deletedAt').equals(null);
  }

  async findByProviderAndClient(providerId: string, clientId: string): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findOne({ providerId, clientId, deletedAt: null });
  }

  async findByProvider(providerId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IProviderClientMapping>> {
    const skip = (page - 1) * limit;
    const [mappings, total] = await Promise.all([
      ProviderClientMapping.find({ providerId, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      ProviderClientMapping.countDocuments({ providerId, deletedAt: null }),
    ]);
    return { data: mappings, total };
  }

  async findByClient(clientId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IProviderClientMapping>> {
    const skip = (page - 1) * limit;
    const [mappings, total] = await Promise.all([
      ProviderClientMapping.find({ clientId, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      ProviderClientMapping.countDocuments({ clientId, deletedAt: null }),
    ]);
    return { data: mappings, total };
  }

  async findByStatus(status: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IProviderClientMapping>> {
    const skip = (page - 1) * limit;
    const [mappings, total] = await Promise.all([
      ProviderClientMapping.find({ assignmentStatus: status, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      ProviderClientMapping.countDocuments({ assignmentStatus: status, deletedAt: null }),
    ]);
    return { data: mappings, total };
  }

  async findAll(page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IProviderClientMapping>> {
    const skip = (page - 1) * limit;
    const [mappings, total] = await Promise.all([
      ProviderClientMapping.find({ deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      ProviderClientMapping.countDocuments({ deletedAt: null }),
    ]);
    return { data: mappings, total };
  }

  async search(query: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IProviderClientMapping>> {
    const skip = (page - 1) * limit;
    const [mappings, total] = await Promise.all([
      ProviderClientMapping.find(
        {
          $or: [{ 'provider.code': new RegExp(query, 'i') }, { 'client.code': new RegExp(query, 'i') }],
          deletedAt: null,
        },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      ProviderClientMapping.countDocuments({
        $or: [{ 'provider.code': new RegExp(query, 'i') }, { 'client.code': new RegExp(query, 'i') }],
        deletedAt: null,
      }),
    ]);
    return { data: mappings, total };
  }

  async updateStatus(id: string, status: string): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findByIdAndUpdate(
      id,
      {
        assignmentStatus: status,
        $push: {
          auditLog: {
            action: `STATUS_CHANGED_TO_${status}`,
            performedBy: 'SYSTEM',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );
  }

  async updateCommission(id: string, commissionData: any): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findByIdAndUpdate(id, { ...commissionData, updatedAt: new Date() }, { new: true });
  }

  async updateStatistics(id: string, stats: any): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findByIdAndUpdate(
      id,
      {
        statistics: {
          ...stats,
          lastTradeAt: new Date(),
        },
      },
      { new: true }
    );
  }

  async addAuditLog(id: string, action: string, performedBy: string, details?: any): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findByIdAndUpdate(
      id,
      {
        $push: {
          auditLog: {
            action,
            performedBy,
            details,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );
  }

  async softDelete(id: string): Promise<void> {
    await ProviderClientMapping.findByIdAndUpdate(id, { deletedAt: new Date() });
  }

  async bulkCreateMappings(mappings: Partial<IProviderClientMapping>[]): Promise<IProviderClientMapping[]> {
    return ProviderClientMapping.insertMany(mappings);
  }

  async updatePreferences(id: string, preferences: any): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findByIdAndUpdate(id, { preferences }, { new: true });
  }

  async getStatistics(): Promise<any> {
    const stats = await ProviderClientMapping.aggregate([
      { $match: { deletedAt: null } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$assignmentStatus', 'ACTIVE'] }, 1, 0] } },
          inactive: { $sum: { $cond: [{ $eq: ['$assignmentStatus', 'INACTIVE'] }, 1, 0] } },
          suspended: { $sum: { $cond: [{ $eq: ['$assignmentStatus', 'SUSPENDED'] }, 1, 0] } },
          closed: { $sum: { $cond: [{ $eq: ['$assignmentStatus', 'CLOSED'] }, 1, 0] } },
          totalCommission: { $sum: '$statistics.totalCommission' },
          averageCommissionRate: { $avg: '$commissionRate' },
          totalTrades: { $sum: '$statistics.totalTrades' },
        },
      },
    ]);
    return stats[0] || {};
  }

  async getProviderStatistics(providerId: string): Promise<any> {
    const stats = await ProviderClientMapping.aggregate([
      { $match: { providerId, deletedAt: null } },
      {
        $group: {
          _id: null,
          totalClients: { $sum: 1 },
          activeClients: { $sum: { $cond: [{ $eq: ['$assignmentStatus', 'ACTIVE'] }, 1, 0] } },
          totalCommissionEarned: { $sum: '$statistics.totalCommission' },
          averageClientProfitLoss: { $avg: '$statistics.clientProfitLoss' },
          totalClientTrades: { $sum: '$statistics.totalTrades' },
        },
      },
    ]);
    return stats[0] || {};
  }

  async getClientProviders(clientId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<IProviderClientMapping>> {
    const skip = (page - 1) * limit;
    const [mappings, total] = await Promise.all([
      ProviderClientMapping.find({ clientId, assignmentStatus: 'ACTIVE', deletedAt: null }).skip(skip).limit(limit),
      ProviderClientMapping.countDocuments({ clientId, assignmentStatus: 'ACTIVE', deletedAt: null }),
    ]);
    return { data: mappings, total };
  }

  async findActiveMapping(providerId: string, clientId: string): Promise<IProviderClientMapping | null> {
    return ProviderClientMapping.findOne({ providerId, clientId, assignmentStatus: 'ACTIVE', deletedAt: null });
  }

  async exportMappings(): Promise<IProviderClientMapping[]> {
    return ProviderClientMapping.find({ deletedAt: null }).sort({ createdAt: -1 });
  }
}

export default new ProviderClientMappingRepository();

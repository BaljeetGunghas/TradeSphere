import { ClientModel, type IClient } from '../models/Client.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ClientRepository');

export class ClientRepository {
  async create(clientData: Partial<IClient>): Promise<IClient> {
    try {
      const client = new ClientModel(clientData);
      return await client.save();
    } catch (error) {
      logger.error('Error creating client', error);
      throw error;
    }
  }

  async findById(id: string): Promise<IClient | null> {
    return ClientModel.findById(id).where({ deletedAt: null });
  }

  async findByUserId(userId: string): Promise<IClient | null> {
    return ClientModel.findOne({ userId, deletedAt: null });
  }

  async findByClientCode(code: string): Promise<IClient | null> {
    return ClientModel.findOne({ clientCode: code.toUpperCase(), deletedAt: null });
  }

  async findByProviderId(providerId: string, page: number = 1, limit: number = 10): Promise<{
    clients: IClient[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = { providerId, deletedAt: null };

    const clients = await ClientModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ClientModel.countDocuments(query);

    return { clients, total };
  }

  async findAll(
    filter: Record<string, any> = {},
    page: number = 1,
    limit: number = 10
  ): Promise<{ clients: IClient[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = { ...filter, deletedAt: null };

    const clients = await ClientModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ClientModel.countDocuments(query);

    return { clients, total };
  }

  async findByStatus(status: string, page: number = 1, limit: number = 10): Promise<{
    clients: IClient[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = { accountStatus: status, deletedAt: null };

    const clients = await ClientModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ClientModel.countDocuments(query);

    return { clients, total };
  }

  async findByRiskProfile(profile: string, limit: number = 10): Promise<IClient[]> {
    return ClientModel.find({
      riskProfile: profile,
      accountStatus: 'ACTIVE',
      deletedAt: null,
    })
      .limit(limit)
      .sort({ createdAt: -1 });
  }

  async findByKycStatus(status: string, page: number = 1, limit: number = 10): Promise<{
    clients: IClient[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = { kycStatus: status, deletedAt: null };

    const clients = await ClientModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ClientModel.countDocuments(query);

    return { clients, total };
  }

  async search(query: string, page: number = 1, limit: number = 10): Promise<{
    clients: IClient[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const searchQuery = {
      $or: [
        { clientCode: new RegExp(query, 'i') },
        { userId: new RegExp(query, 'i') },
      ],
      deletedAt: null,
    };

    const clients = await ClientModel.find(searchQuery)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ClientModel.countDocuments(searchQuery);

    return { clients, total };
  }

  async findByTenantId(
    tenantId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ clients: IClient[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = { tenantId, deletedAt: null };

    const clients = await ClientModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ClientModel.countDocuments(query);

    return { clients, total };
  }

  async update(id: string, updateData: Partial<IClient>): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async updateStatus(id: string, status: string): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, { accountStatus: status }, { new: true });
  }

  async updateKycStatus(id: string, status: string): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, { kycStatus: status }, { new: true });
  }

  async updateVerificationStatus(id: string, status: string): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, { verificationStatus: status }, { new: true });
  }

  async updateRiskProfile(id: string, profile: string): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, { riskProfile: profile }, { new: true });
  }

  async updateCapital(id: string, available: number, used: number): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(
      id,
      {
        availableCapital: available,
        usedCapital: used,
      },
      { new: true }
    );
  }

  async updatePortfolio(
    id: string,
    portfolioValue: number,
    profitLoss: number,
    profitLossPercentage: number
  ): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(
      id,
      {
        portfolioValue,
        profitLoss,
        profitLossPercentage,
        lastActivityAt: new Date(),
      },
      { new: true }
    );
  }

  async updateSettings(id: string, settings: any): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, { $set: { settings } }, { new: true });
  }

  async updatePreferences(id: string, preferences: any): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, { $set: { preferences } }, { new: true });
  }

  async updateLastActivity(id: string): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(id, { lastActivityAt: new Date() }, { new: true });
  }

  async softDelete(id: string): Promise<IClient | null> {
    return ClientModel.findByIdAndUpdate(
      id,
      { deletedAt: new Date(), accountStatus: 'CLOSED' },
      { new: true }
    );
  }

  async hardDelete(id: string): Promise<any> {
    return ClientModel.findByIdAndDelete(id);
  }

  async count(filter: Record<string, any> = {}): Promise<number> {
    return ClientModel.countDocuments({ ...filter, deletedAt: null });
  }

  async bulkUpdate(ids: string[], updateData: Partial<IClient>): Promise<any> {
    return ClientModel.updateMany({ _id: { $in: ids } }, updateData);
  }

  async bulkUpdateStatus(ids: string[], status: string): Promise<any> {
    return ClientModel.updateMany({ _id: { $in: ids } }, { accountStatus: status });
  }

  async bulkDelete(ids: string[]): Promise<any> {
    return ClientModel.updateMany(
      { _id: { $in: ids } },
      { deletedAt: new Date(), accountStatus: 'CLOSED' }
    );
  }

  async getStatistics(): Promise<{
    total: number;
    active: number;
    verified: number;
    kycApproved: number;
    totalCapital: number;
    totalProfitLoss: number;
  }> {
    const total = await ClientModel.countDocuments({ deletedAt: null });
    const active = await ClientModel.countDocuments({ accountStatus: 'ACTIVE', deletedAt: null });
    const verified = await ClientModel.countDocuments({ verificationStatus: 'VERIFIED', deletedAt: null });
    const kycApproved = await ClientModel.countDocuments({ kycStatus: 'APPROVED', deletedAt: null });

    const capitals = await ClientModel.aggregate([
      { $match: { deletedAt: null } },
      {
        $group: {
          _id: null,
          totalCapital: { $sum: '$availableCapital' },
          totalProfitLoss: { $sum: '$profitLoss' },
        },
      },
    ]);

    const totalCapital = capitals[0]?.totalCapital || 0;
    const totalProfitLoss = capitals[0]?.totalProfitLoss || 0;

    return { total, active, verified, kycApproved, totalCapital, totalProfitLoss };
  }
}

export default ClientRepository;

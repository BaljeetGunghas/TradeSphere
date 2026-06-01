import { ProviderModel, type IProvider } from '../models/Provider.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ProviderRepository');

export class ProviderRepository {
  async create(providerData: Partial<IProvider>): Promise<IProvider> {
    try {
      const provider = new ProviderModel(providerData);
      return await provider.save();
    } catch (error) {
      logger.error('Error creating provider', error);
      throw error;
    }
  }

  async findById(id: string): Promise<IProvider | null> {
    return ProviderModel.findById(id).where({ deletedAt: null });
  }

  async findByUserId(userId: string): Promise<IProvider | null> {
    return ProviderModel.findOne({ userId, deletedAt: null });
  }

  async findByProviderCode(code: string): Promise<IProvider | null> {
    return ProviderModel.findOne({ providerCode: code.toUpperCase(), deletedAt: null });
  }

  async findAll(
    filter: Record<string, any> = {},
    page: number = 1,
    limit: number = 10
  ): Promise<{ providers: IProvider[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = { ...filter, deletedAt: null };

    const providers = await ProviderModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ProviderModel.countDocuments(query);

    return { providers, total };
  }

  async findActive(page: number = 1, limit: number = 10): Promise<{ providers: IProvider[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = { status: 'ACTIVE', isVerified: true, deletedAt: null };

    const providers = await ProviderModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ rating: -1 });
    const total = await ProviderModel.countDocuments(query);

    return { providers, total };
  }

  async findByStatus(status: string, page: number = 1, limit: number = 10): Promise<{
    providers: IProvider[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = { status, deletedAt: null };

    const providers = await ProviderModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ProviderModel.countDocuments(query);

    return { providers, total };
  }

  async findByVerificationStatus(
    status: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ providers: IProvider[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = { verificationStatus: status, deletedAt: null };

    const providers = await ProviderModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ProviderModel.countDocuments(query);

    return { providers, total };
  }

  async findByKycStatus(status: string, page: number = 1, limit: number = 10): Promise<{
    providers: IProvider[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = { kycStatus: status, deletedAt: null };

    const providers = await ProviderModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ProviderModel.countDocuments(query);

    return { providers, total };
  }

  async search(query: string, page: number = 1, limit: number = 10): Promise<{
    providers: IProvider[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const searchQuery = {
      $or: [
        { businessName: new RegExp(query, 'i') },
        { displayName: new RegExp(query, 'i') },
        { providerCode: new RegExp(query, 'i') },
        { bio: new RegExp(query, 'i') },
      ],
      deletedAt: null,
    };

    const providers = await ProviderModel.find(searchQuery)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ProviderModel.countDocuments(searchQuery);

    return { providers, total };
  }

  async findTopRated(limit: number = 10): Promise<IProvider[]> {
    return ProviderModel.find({ status: 'ACTIVE', isVerified: true, deletedAt: null })
      .limit(limit)
      .sort({ rating: -1 });
  }

  async findBySpecialization(specialization: string, limit: number = 10): Promise<IProvider[]> {
    return ProviderModel.find({
      specializations: specialization,
      status: 'ACTIVE',
      isVerified: true,
      deletedAt: null,
    })
      .limit(limit)
      .sort({ rating: -1 });
  }

  async findByTenantId(
    tenantId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ providers: IProvider[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = { tenantId, deletedAt: null };

    const providers = await ProviderModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await ProviderModel.countDocuments(query);

    return { providers, total };
  }

  async update(id: string, updateData: Partial<IProvider>): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async updateStatus(id: string, status: string): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(id, { status }, { new: true });
  }

  async updateVerificationStatus(id: string, status: string): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(
      id,
      {
        verificationStatus: status,
        isVerified: status === 'VERIFIED',
      },
      { new: true }
    );
  }

  async updateKycStatus(id: string, status: string): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(id, { kycStatus: status }, { new: true });
  }

  async updateClientCount(id: string, count: number): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(id, { activeClientCount: count }, { new: true });
  }

  async incrementClientCount(id: string, increment: number = 1): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(id, { $inc: { activeClientCount: increment } }, { new: true });
  }

  async updateRating(id: string, rating: number): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(id, { rating }, { new: true });
  }

  async updateSettings(id: string, settings: any): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(
      id,
      { $set: { settings } },
      { new: true }
    );
  }

  async softDelete(id: string): Promise<IProvider | null> {
    return ProviderModel.findByIdAndUpdate(
      id,
      { deletedAt: new Date(), status: 'INACTIVE' },
      { new: true }
    );
  }

  async hardDelete(id: string): Promise<any> {
    return ProviderModel.findByIdAndDelete(id);
  }

  async count(filter: Record<string, any> = {}): Promise<number> {
    return ProviderModel.countDocuments({ ...filter, deletedAt: null });
  }

  async bulkUpdate(ids: string[], updateData: Partial<IProvider>): Promise<any> {
    return ProviderModel.updateMany({ _id: { $in: ids } }, updateData);
  }

  async bulkUpdateStatus(ids: string[], status: string): Promise<any> {
    return ProviderModel.updateMany({ _id: { $in: ids } }, { status });
  }

  async bulkDelete(ids: string[]): Promise<any> {
    return ProviderModel.updateMany(
      { _id: { $in: ids } },
      { deletedAt: new Date(), status: 'INACTIVE' }
    );
  }

  async getStatistics(): Promise<{
    total: number;
    active: number;
    verified: number;
    kycApproved: number;
    averageRating: number;
  }> {
    const total = await ProviderModel.countDocuments({ deletedAt: null });
    const active = await ProviderModel.countDocuments({ status: 'ACTIVE', deletedAt: null });
    const verified = await ProviderModel.countDocuments({ isVerified: true, deletedAt: null });
    const kycApproved = await ProviderModel.countDocuments({ kycStatus: 'APPROVED', deletedAt: null });

    const avgRatingResult = await ProviderModel.aggregate([
      { $match: { deletedAt: null } },
      { $group: { _id: null, averageRating: { $avg: '$rating' } } },
    ]);

    const averageRating = avgRatingResult[0]?.averageRating || 0;

    return { total, active, verified, kycApproved, averageRating };
  }

  async getCapacityStatus(id: string): Promise<{
    clientLimit: number;
    activeClientCount: number;
    availableCapacity: number;
    utilizationPercentage: number;
  } | null> {
    const provider = await ProviderModel.findById(id);
    if (!provider) return null;

    const availableCapacity = provider.clientLimit - provider.activeClientCount;
    const utilizationPercentage = (provider.activeClientCount / provider.clientLimit) * 100;

    return {
      clientLimit: provider.clientLimit,
      activeClientCount: provider.activeClientCount,
      availableCapacity: Math.max(0, availableCapacity),
      utilizationPercentage,
    };
  }

  async hasCapacity(id: string): Promise<boolean> {
    const provider = await ProviderModel.findById(id);
    if (!provider) return false;
    return provider.activeClientCount < provider.clientLimit;
  }
}

export default ProviderRepository;

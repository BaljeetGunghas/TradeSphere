import Subscription, { ISubscription } from '../models/Subscription.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class SubscriptionRepository {
  async create(data: Partial<ISubscription>): Promise<ISubscription> {
    const subscription = new Subscription(data);
    return subscription.save();
  }

  async findById(id: string): Promise<ISubscription | null> {
    return Subscription.findById(id).where('deletedAt').equals(null);
  }

  async findBySubscriptionCode(code: string): Promise<ISubscription | null> {
    return Subscription.findOne({ subscriptionCode: code, deletedAt: null });
  }

  async findByClientId(clientId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<ISubscription>> {
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find({ clientId, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Subscription.countDocuments({ clientId, deletedAt: null }),
    ]);
    return { data: subscriptions, total };
  }

  async findByProviderId(providerId: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<ISubscription>> {
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find({ providerId, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Subscription.countDocuments({ providerId, deletedAt: null }),
    ]);
    return { data: subscriptions, total };
  }

  async findByStatus(status: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<ISubscription>> {
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find({ status, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Subscription.countDocuments({ status, deletedAt: null }),
    ]);
    return { data: subscriptions, total };
  }

  async findByPlan(plan: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<ISubscription>> {
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find({ plan, deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Subscription.countDocuments({ plan, deletedAt: null }),
    ]);
    return { data: subscriptions, total };
  }

  async findAll(page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<ISubscription>> {
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find({ deletedAt: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Subscription.countDocuments({ deletedAt: null }),
    ]);
    return { data: subscriptions, total };
  }

  async search(query: string, page: number = 1, limit: number = 10): PromiseLike<RepositoryResponse<ISubscription>> {
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find(
        {
          $or: [
            { subscriptionCode: new RegExp(query, 'i') },
            { plan: new RegExp(query, 'i') },
          ],
          deletedAt: null,
        },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      Subscription.countDocuments({
        $or: [
          { subscriptionCode: new RegExp(query, 'i') },
          { plan: new RegExp(query, 'i') },
        ],
        deletedAt: null,
      }),
    ]);
    return { data: subscriptions, total };
  }

  async update(id: string, data: Partial<ISubscription>): Promise<ISubscription | null> {
    return Subscription.findByIdAndUpdate(id, { ...data, updatedAt: new Date() }, { new: true });
  }

  async updateStatus(id: string, status: string): Promise<ISubscription | null> {
    return Subscription.findByIdAndUpdate(
      id,
      {
        status,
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

  async recordBillingTransaction(id: string, amount: number, transactionId: string): Promise<ISubscription | null> {
    return Subscription.findByIdAndUpdate(
      id,
      {
        $push: {
          'billing.billingHistory': {
            date: new Date(),
            amount,
            status: 'SUCCESS',
            transactionId,
          },
        },
        'payment.lastPaymentDate': new Date(),
      },
      { new: true }
    );
  }

  async updateUsage(id: string, tradesUsed: number, portfolioValueUsed: number): Promise<ISubscription | null> {
    return Subscription.findByIdAndUpdate(
      id,
      {
        'usage.tradesUsed': tradesUsed,
        'usage.portfolioValueUsed': portfolioValueUsed,
      },
      { new: true }
    );
  }

  async renewSubscription(id: string, newEndDate: Date): Promise<ISubscription | null> {
    return Subscription.findByIdAndUpdate(
      id,
      {
        status: 'ACTIVE',
        'subscription.renewalDate': new Date(),
        'subscription.endDate': newEndDate,
        $push: {
          auditLog: {
            action: 'SUBSCRIPTION_RENEWED',
            performedBy: 'SYSTEM',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );
  }

  async cancelSubscription(id: string, reason?: string): Promise<ISubscription | null> {
    return Subscription.findByIdAndUpdate(
      id,
      {
        status: 'CANCELLED',
        'subscription.cancellationDate': new Date(),
        'subscription.cancellationReason': reason,
        $push: {
          auditLog: {
            action: 'SUBSCRIPTION_CANCELLED',
            performedBy: 'SYSTEM',
            details: { reason },
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );
  }

  async softDelete(id: string): Promise<void> {
    await Subscription.findByIdAndUpdate(id, { deletedAt: new Date() });
  }

  async getStatistics(): Promise<any> {
    const stats = await Subscription.aggregate([
      { $match: { deletedAt: null } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'ACTIVE'] }, 1, 0] } },
          paused: { $sum: { $cond: [{ $eq: ['$status', 'PAUSED'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 1, 0] } },
          expired: { $sum: { $cond: [{ $eq: ['$status', 'EXPIRED'] }, 1, 0] } },
          totalMRR: { $sum: '$billing.amount' },
          totalARR: { $sum: { $multiply: ['$billing.amount', { $cond: [{ $eq: ['$billing.cycle', 'ANNUAL'] }, 1, { $cond: [{ $eq: ['$billing.cycle', 'MONTHLY'] }, 12, 4] }] }] } },
          averageMonthlyFee: { $avg: '$pricing.total' },
          byPlan: {
            $push: {
              plan: '$plan',
              count: 1,
            },
          },
        },
      },
    ]);
    return stats[0] || {};
  }

  async getClientSubscriptionHistory(clientId: string): Promise<ISubscription[]> {
    return Subscription.find({ clientId }).sort({ createdAt: -1 });
  }

  async findExpiringSubscriptions(days: number = 7): Promise<ISubscription[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return Subscription.find({
      status: 'ACTIVE',
      deletedAt: null,
      'subscription.endDate': {
        $lte: futureDate,
        $gte: new Date(),
      },
    });
  }

  async findUpcomingBillings(days: number = 7): Promise<ISubscription[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return Subscription.find({
      status: 'ACTIVE',
      deletedAt: null,
      'billing.nextBillingDate': {
        $lte: futureDate,
        $gte: new Date(),
      },
    });
  }

  async exportSubscriptions(): Promise<ISubscription[]> {
    return Subscription.find({ deletedAt: null }).sort({ createdAt: -1 });
  }

  async bulkUpdateStatus(ids: string[], status: string): Promise<void> {
    await Subscription.updateMany({ _id: { $in: ids } }, { status });
  }

  async getPlanStatistics(plan: string): Promise<any> {
    const stats = await Subscription.aggregate([
      { $match: { plan, deletedAt: null } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$status', 'ACTIVE'] }, 1, 0] } },
          totalRevenue: { $sum: '$pricing.total' },
          averageRevenue: { $avg: '$pricing.total' },
        },
      },
    ]);
    return stats[0] || {};
  }

  async addAuditLog(id: string, action: string, performedBy: string, details?: any): Promise<ISubscription | null> {
    return Subscription.findByIdAndUpdate(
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
}

export default new SubscriptionRepository();

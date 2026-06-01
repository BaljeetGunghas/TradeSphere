import SubscriptionRepository from '../database/repositories/SubscriptionRepository.js';
import ClientRepository from '../database/repositories/ClientRepository.js';
import ProviderRepository from '../database/repositories/ProviderRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('SubscriptionService');

const PLAN_CONFIG = {
  BASIC: {
    monthlyFee: 499,
    maxTrades: 50,
    maxPortfolioValue: 500000,
    features: ['basicCharts', 'priceAlerts'],
  },
  STANDARD: {
    monthlyFee: 999,
    maxTrades: 200,
    maxPortfolioValue: 2000000,
    features: ['advancedCharts', 'technicalAnalysis', 'realTimeAlerts', 'backtesting'],
  },
  PREMIUM: {
    monthlyFee: 2499,
    maxTrades: 500,
    maxPortfolioValue: 5000000,
    features: ['advancedCharts', 'technicalAnalysis', 'realTimeAlerts', 'backtesting', 'riskAnalysis', 'portfolioOptimization', 'advancedReporting'],
  },
  ENTERPRISE: {
    monthlyFee: 9999,
    maxTrades: -1,
    maxPortfolioValue: -1,
    features: ['*'],
  },
};

class SubscriptionService {
  private repository: any;
  private clientRepository: any;
  private providerRepository: any;

  constructor() {
    this.repository = SubscriptionRepository;
    this.clientRepository = ClientRepository;
    this.providerRepository = ProviderRepository;
  }

  generateSubscriptionCode(): string {
    return `SUB-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
  }

  async createSubscription(data: {
    clientId: string;
    providerId: string;
    plan: string;
    billingCycle: string;
    paymentMethod: string;
    autoRenew?: boolean;
  }) {
    const client = await this.clientRepository.findById(data.clientId);
    if (!client) throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);

    const provider = await this.providerRepository.findById(data.providerId);
    if (!provider) throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);

    const planConfig = PLAN_CONFIG[data.plan as keyof typeof PLAN_CONFIG];
    if (!planConfig) throw new AppError('INVALID_PLAN', 'Invalid plan', 400);

    const nextBillingDate = new Date();
    if (data.billingCycle === 'MONTHLY') nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    else if (data.billingCycle === 'QUARTERLY') nextBillingDate.setMonth(nextBillingDate.getMonth() + 3);
    else if (data.billingCycle === 'ANNUAL') nextBillingDate.setFullYear(nextBillingDate.getFullYear() + 1);

    const endDate = new Date(nextBillingDate);

    const amount = planConfig.monthlyFee * (data.billingCycle === 'MONTHLY' ? 1 : data.billingCycle === 'QUARTERLY' ? 3 : 12);

    const subscriptionData = {
      clientId: data.clientId,
      providerId: data.providerId,
      subscriptionCode: this.generateSubscriptionCode(),
      plan: data.plan,
      status: 'ACTIVE',
      tier: {
        monthlyFee: planConfig.monthlyFee,
        maxTrades: planConfig.maxTrades,
        maxPortfolioValue: planConfig.maxPortfolioValue,
        features: planConfig.features,
      },
      billing: {
        cycle: data.billingCycle,
        amount,
        nextBillingDate,
        billingHistory: [],
      },
      subscription: {
        startDate: new Date(),
        endDate,
        autoRenew: data.autoRenew ?? true,
      },
      pricing: {
        baseFee: amount,
        total: amount,
        currency: 'INR',
      },
      payment: {
        method: data.paymentMethod,
        nextPaymentDueDate: nextBillingDate,
      },
    };

    const subscription = await this.repository.create(subscriptionData);
    logger.info(`Subscription ${subscription.subscriptionCode} created for client ${data.clientId}`, { subscription });
    return subscription;
  }

  async getSubscriptionById(id: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);
    return subscription;
  }

  async getClientSubscriptions(clientId: string, page: number = 1, limit: number = 10) {
    const client = await this.clientRepository.findById(clientId);
    if (!client) throw new AppError('CLIENT_NOT_FOUND', 'Client not found', 404);

    const result = await this.repository.findByClientId(clientId, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      subscriptions: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getProviderSubscriptions(providerId: string, page: number = 1, limit: number = 10) {
    const provider = await this.providerRepository.findById(providerId);
    if (!provider) throw new AppError('PROVIDER_NOT_FOUND', 'Provider not found', 404);

    const result = await this.repository.findByProviderId(providerId, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      subscriptions: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async listSubscriptions(page: number = 1, limit: number = 10) {
    const result = await this.repository.findAll(page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      subscriptions: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async searchSubscriptions(query: string, page: number = 1, limit: number = 10) {
    const result = await this.repository.search(query, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      subscriptions: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async updateSubscriptionStatus(id: string, status: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    const validStatuses = ['ACTIVE', 'INACTIVE', 'PAUSED', 'CANCELLED', 'EXPIRED'];
    if (!validStatuses.includes(status)) throw new AppError('INVALID_STATUS', 'Invalid status', 400);

    const updated = await this.repository.updateStatus(id, status);
    logger.info(`Subscription ${id} status updated to ${status}`);
    return updated;
  }

  async recordPayment(id: string, amount: number, transactionId: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    const updated = await this.repository.recordBillingTransaction(id, amount, transactionId);
    logger.info(`Payment recorded for subscription ${id}`, { amount, transactionId });
    return updated;
  }

  async updateUsage(id: string, tradesUsed: number, portfolioValueUsed: number) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    return this.repository.updateUsage(id, tradesUsed, portfolioValueUsed);
  }

  async renewSubscription(id: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    if (!subscription.subscription.autoRenew) throw new AppError('AUTO_RENEW_DISABLED', 'Auto-renew is disabled', 400);

    const newEndDate = new Date(subscription.subscription.endDate || new Date());
    if (subscription.billing.cycle === 'MONTHLY') newEndDate.setMonth(newEndDate.getMonth() + 1);
    else if (subscription.billing.cycle === 'QUARTERLY') newEndDate.setMonth(newEndDate.getMonth() + 3);
    else if (subscription.billing.cycle === 'ANNUAL') newEndDate.setFullYear(newEndDate.getFullYear() + 1);

    const updated = await this.repository.renewSubscription(id, newEndDate);
    logger.info(`Subscription ${id} renewed`, { newEndDate });
    return updated;
  }

  async cancelSubscription(id: string, reason?: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    const updated = await this.repository.cancelSubscription(id, reason);
    logger.info(`Subscription ${id} cancelled`, { reason });
    return updated;
  }

  async deleteSubscription(id: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    await this.repository.softDelete(id);
    logger.info(`Subscription ${id} deleted`);
  }

  async getStatistics() {
    return this.repository.getStatistics();
  }

  async getPlanStatistics(plan: string) {
    const validPlans = ['BASIC', 'STANDARD', 'PREMIUM', 'ENTERPRISE'];
    if (!validPlans.includes(plan)) throw new AppError('INVALID_PLAN', 'Invalid plan', 400);

    return this.repository.getPlanStatistics(plan);
  }

  async getExpiringSubscriptions(days: number = 7) {
    return this.repository.findExpiringSubscriptions(days);
  }

  async getUpcomingBillings(days: number = 7) {
    return this.repository.findUpcomingBillings(days);
  }

  async exportSubscriptions() {
    return this.repository.exportSubscriptions();
  }

  async upgradePlan(id: string, newPlan: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    const newPlanConfig = PLAN_CONFIG[newPlan as keyof typeof PLAN_CONFIG];
    if (!newPlanConfig) throw new AppError('INVALID_PLAN', 'Invalid plan', 400);

    const oldPlanConfig = PLAN_CONFIG[subscription.plan as keyof typeof PLAN_CONFIG];
    if (!oldPlanConfig) throw new AppError('INVALID_PLAN', 'Invalid current plan', 400);

    const prorataAmount = ((newPlanConfig.monthlyFee - oldPlanConfig.monthlyFee) / 30) * 15;

    const updatedData = {
      plan: newPlan,
      'tier.monthlyFee': newPlanConfig.monthlyFee,
      'tier.maxTrades': newPlanConfig.maxTrades,
      'tier.maxPortfolioValue': newPlanConfig.maxPortfolioValue,
      'tier.features': newPlanConfig.features,
      'pricing.baseFee': newPlanConfig.monthlyFee,
      'pricing.total': newPlanConfig.monthlyFee + prorataAmount,
    };

    const updated = await this.repository.update(id, updatedData);
    logger.info(`Subscription ${id} upgraded from ${subscription.plan} to ${newPlan}`);
    return updated;
  }

  async downgradePlan(id: string, newPlan: string) {
    const subscription = await this.repository.findById(id);
    if (!subscription) throw new AppError('SUBSCRIPTION_NOT_FOUND', 'Subscription not found', 404);

    const newPlanConfig = PLAN_CONFIG[newPlan as keyof typeof PLAN_CONFIG];
    if (!newPlanConfig) throw new AppError('INVALID_PLAN', 'Invalid plan', 400);

    const updatedData = {
      plan: newPlan,
      'tier.monthlyFee': newPlanConfig.monthlyFee,
      'tier.maxTrades': newPlanConfig.maxTrades,
      'tier.maxPortfolioValue': newPlanConfig.maxPortfolioValue,
      'tier.features': newPlanConfig.features,
      'pricing.baseFee': newPlanConfig.monthlyFee,
      'pricing.total': newPlanConfig.monthlyFee,
    };

    const updated = await this.repository.update(id, updatedData);
    logger.info(`Subscription ${id} downgraded from ${subscription.plan} to ${newPlan}`);
    return updated;
  }
}

export default SubscriptionService;

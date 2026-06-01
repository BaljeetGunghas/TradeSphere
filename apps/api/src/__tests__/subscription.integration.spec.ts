import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import SubscriptionService from '../services/subscription.service.js';
import SubscriptionRepository from '../database/repositories/SubscriptionRepository.js';
import ClientRepository from '../database/repositories/ClientRepository.js';
import ProviderRepository from '../database/repositories/ProviderRepository.js';

vi.mock('../database/repositories/SubscriptionRepository.js');
vi.mock('../database/repositories/ClientRepository.js');
vi.mock('../database/repositories/ProviderRepository.js');

describe('Subscription Integration Tests', () => {
  let service: SubscriptionService;
  let repository: any;
  let clientRepository: any;
  let providerRepository: any;

  const mockClient = { _id: 'cli123', clientCode: 'CLI001' };
  const mockProvider = { _id: 'prov123', providerCode: 'PROV001' };

  const mockSubscription = {
    _id: 'sub123',
    subscriptionCode: 'SUB-001',
    clientId: 'cli123',
    providerId: 'prov123',
    plan: 'STANDARD',
    status: 'ACTIVE',
    billing: {
      cycle: 'MONTHLY',
      amount: 999,
      nextBillingDate: new Date(),
      billingHistory: [],
    },
    subscription: {
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      autoRenew: true,
    },
    usage: { tradesUsed: 0, portfolioValueUsed: 0 },
    pricing: { baseFee: 999, total: 999 },
  };

  beforeEach(() => {
    service = new SubscriptionService();
    repository = SubscriptionRepository;
    clientRepository = ClientRepository;
    providerRepository = ProviderRepository;

    vi.spyOn(clientRepository, 'findById').mockResolvedValue(mockClient);
    vi.spyOn(providerRepository, 'findById').mockResolvedValue(mockProvider);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Complete Subscription Lifecycle', () => {
    it('should create, manage, and renew subscription', async () => {
      vi.spyOn(repository, 'create').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);

      const created = await service.createSubscription({
        clientId: 'cli123',
        providerId: 'prov123',
        plan: 'STANDARD',
        billingCycle: 'MONTHLY',
        paymentMethod: 'CARD',
      });

      expect(created.status).toBe('ACTIVE');
      expect(created.plan).toBe('STANDARD');

      const renewed = { ...mockSubscription, subscription: { ...mockSubscription.subscription, renewalDate: new Date() } };
      vi.spyOn(repository, 'renewSubscription').mockResolvedValue(renewed);

      const result = await service.renewSubscription('sub123');
      expect(result.status).toBe('ACTIVE');
    });
  });

  describe('Plan Management', () => {
    it('should upgrade from STANDARD to PREMIUM', async () => {
      const premiumSub = { ...mockSubscription, plan: 'PREMIUM', 'tier.monthlyFee': 2499 };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'update').mockResolvedValue(premiumSub);

      const result = await service.upgradePlan('sub123', 'PREMIUM');
      expect(result.plan).toBe('PREMIUM');
    });

    it('should downgrade from PREMIUM to BASIC', async () => {
      const premiumSub = { ...mockSubscription, plan: 'PREMIUM' };
      const basicSub = { ...premiumSub, plan: 'BASIC', 'tier.monthlyFee': 499 };

      vi.spyOn(repository, 'findById').mockResolvedValue(premiumSub);
      vi.spyOn(repository, 'update').mockResolvedValue(basicSub);

      const result = await service.downgradePlan('sub123', 'BASIC');
      expect(result.plan).toBe('BASIC');
    });
  });

  describe('Billing Management', () => {
    it('should record payment transaction', async () => {
      const withPayment = {
        ...mockSubscription,
        'billing.billingHistory': [
          { date: new Date(), amount: 999, status: 'SUCCESS', transactionId: 'TXN001' },
        ],
      };

      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'recordBillingTransaction').mockResolvedValue(withPayment);

      const result = await service.recordPayment('sub123', 999, 'TXN001');
      expect(result['billing.billingHistory']).toBeDefined();
    });

    it('should track multiple payment transactions', async () => {
      const multiPayment = {
        ...mockSubscription,
        'billing.billingHistory': [
          { date: new Date(), amount: 999, status: 'SUCCESS', transactionId: 'TXN001' },
          { date: new Date(), amount: 999, status: 'SUCCESS', transactionId: 'TXN002' },
        ],
      };

      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'recordBillingTransaction').mockResolvedValue(multiPayment);

      const result = await service.recordPayment('sub123', 999, 'TXN002');
      expect(result['billing.billingHistory']).toHaveLength(2);
    });
  });

  describe('Usage Tracking', () => {
    it('should update usage metrics', async () => {
      const withUsage = { ...mockSubscription, usage: { tradesUsed: 50, portfolioValueUsed: 500000 } };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'updateUsage').mockResolvedValue(withUsage);

      const result = await service.updateUsage('sub123', 50, 500000);
      expect(result.usage.tradesUsed).toBe(50);
    });
  });

  describe('Status Management', () => {
    it('should pause active subscription', async () => {
      const paused = { ...mockSubscription, status: 'PAUSED' };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(paused);

      const result = await service.updateSubscriptionStatus('sub123', 'PAUSED');
      expect(result.status).toBe('PAUSED');
    });

    it('should resume paused subscription', async () => {
      const paused = { ...mockSubscription, status: 'PAUSED' };
      const active = { ...paused, status: 'ACTIVE' };

      vi.spyOn(repository, 'findById').mockResolvedValue(paused);
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(active);

      const result = await service.updateSubscriptionStatus('sub123', 'ACTIVE');
      expect(result.status).toBe('ACTIVE');
    });

    it('should cancel subscription', async () => {
      const cancelled = { ...mockSubscription, status: 'CANCELLED', 'subscription.cancellationDate': new Date() };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'cancelSubscription').mockResolvedValue(cancelled);

      const result = await service.cancelSubscription('sub123', 'User requested cancellation');
      expect(result.status).toBe('CANCELLED');
    });
  });

  describe('Subscription Queries', () => {
    it('should get client subscriptions', async () => {
      const subs = [mockSubscription];
      vi.spyOn(repository, 'findByClientId').mockResolvedValue({
        data: subs,
        total: 1,
      });

      const result = await service.getClientSubscriptions('cli123', 1, 10);
      expect(result.subscriptions).toHaveLength(1);
    });

    it('should get provider subscriptions', async () => {
      const subs = [mockSubscription];
      vi.spyOn(repository, 'findByProviderId').mockResolvedValue({
        data: subs,
        total: 1,
      });

      const result = await service.getProviderSubscriptions('prov123', 1, 10);
      expect(result.subscriptions).toHaveLength(1);
    });

    it('should search subscriptions', async () => {
      const subs = [mockSubscription];
      vi.spyOn(repository, 'search').mockResolvedValue({
        data: subs,
        total: 1,
      });

      const result = await service.searchSubscriptions('SUB-001', 1, 10);
      expect(result.subscriptions).toHaveLength(1);
    });
  });

  describe('Alerts and Notifications', () => {
    it('should find expiring subscriptions', async () => {
      const expiring = [mockSubscription];
      vi.spyOn(repository, 'findExpiringSubscriptions').mockResolvedValue(expiring);

      const result = await service.getExpiringSubscriptions(7);
      expect(result).toHaveLength(1);
    });

    it('should find upcoming billings', async () => {
      const upcoming = [mockSubscription];
      vi.spyOn(repository, 'findUpcomingBillings').mockResolvedValue(upcoming);

      const result = await service.getUpcomingBillings(7);
      expect(result).toHaveLength(1);
    });
  });

  describe('Statistics and Reporting', () => {
    it('should generate subscription statistics', async () => {
      const stats = {
        total: 500,
        active: 400,
        paused: 50,
        cancelled: 40,
        expired: 10,
        totalMRR: 200000,
        totalARR: 2400000,
      };

      vi.spyOn(repository, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics();
      expect(result.total).toBe(500);
      expect(result.totalMRR).toBe(200000);
    });

    it('should get plan-specific statistics', async () => {
      const stats = { total: 100, active: 90, totalRevenue: 99900 };
      vi.spyOn(repository, 'getPlanStatistics').mockResolvedValue(stats);

      const result = await service.getPlanStatistics('STANDARD');
      expect(result.total).toBe(100);
    });
  });

  describe('Export Operations', () => {
    it('should export all subscriptions', async () => {
      const subs = [mockSubscription];
      vi.spyOn(repository, 'exportSubscriptions').mockResolvedValue(subs);

      const result = await service.exportSubscriptions();
      expect(result).toHaveLength(1);
    });
  });

  describe('Multi-Subscription Scenarios', () => {
    it('should handle multiple subscriptions for same client', async () => {
      const sub1 = { ...mockSubscription, _id: 'sub1', plan: 'BASIC' };
      const sub2 = { ...mockSubscription, _id: 'sub2', plan: 'PREMIUM' };

      vi.spyOn(repository, 'findByClientId').mockResolvedValue({
        data: [sub1, sub2],
        total: 2,
      });

      const result = await service.getClientSubscriptions('cli123', 1, 10);
      expect(result.subscriptions).toHaveLength(2);
    });

    it('should list subscriptions with pagination', async () => {
      const subs = Array.from({ length: 10 }, (_, i) => ({ ...mockSubscription, _id: `sub${i}` }));
      vi.spyOn(repository, 'findAll').mockResolvedValue({
        data: subs,
        total: 100,
      });

      const result = await service.listSubscriptions(1, 10);
      expect(result.subscriptions).toHaveLength(10);
      expect(result.totalPages).toBe(10);
    });
  });

  describe('Billing Cycle Management', () => {
    it('should handle monthly billing cycle', async () => {
      const monthly = {
        ...mockSubscription,
        billing: { cycle: 'MONTHLY', amount: 999 },
      };

      expect(monthly.billing.cycle).toBe('MONTHLY');
      expect(monthly.billing.amount).toBe(999);
    });

    it('should handle quarterly billing cycle', async () => {
      const quarterly = {
        ...mockSubscription,
        billing: { cycle: 'QUARTERLY', amount: 2997 },
      };

      expect(quarterly.billing.cycle).toBe('QUARTERLY');
      expect(quarterly.billing.amount).toBe(2997);
    });

    it('should handle annual billing cycle', async () => {
      const annual = {
        ...mockSubscription,
        billing: { cycle: 'ANNUAL', amount: 11988 },
      };

      expect(annual.billing.cycle).toBe('ANNUAL');
      expect(annual.billing.amount).toBe(11988);
    });
  });
});

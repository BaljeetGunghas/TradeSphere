import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import SubscriptionService from '../../services/subscription.service.js';
import SubscriptionRepository from '../../database/repositories/SubscriptionRepository.js';
import ClientRepository from '../../database/repositories/ClientRepository.js';
import ProviderRepository from '../../database/repositories/ProviderRepository.js';

vi.mock('../../database/repositories/SubscriptionRepository.js');
vi.mock('../../database/repositories/ClientRepository.js');
vi.mock('../../database/repositories/ProviderRepository.js');

describe('SubscriptionService', () => {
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
    billing: { cycle: 'MONTHLY', amount: 999, nextBillingDate: new Date() },
    subscription: { startDate: new Date(), autoRenew: true },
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

  describe('createSubscription', () => {
    it('should create a subscription', async () => {
      vi.spyOn(repository, 'create').mockResolvedValue(mockSubscription);

      const result = await service.createSubscription({
        clientId: 'cli123',
        providerId: 'prov123',
        plan: 'STANDARD',
        billingCycle: 'MONTHLY',
        paymentMethod: 'CARD',
      });

      expect(result.subscriptionCode).toBe('SUB-001');
      expect(result.status).toBe('ACTIVE');
    });

    it('should throw error if client not found', async () => {
      vi.spyOn(clientRepository, 'findById').mockResolvedValue(null);

      await expect(
        service.createSubscription({
          clientId: 'invalid',
          providerId: 'prov123',
          plan: 'STANDARD',
          billingCycle: 'MONTHLY',
          paymentMethod: 'CARD',
        })
      ).rejects.toThrow();
    });

    it('should throw error for invalid plan', async () => {
      await expect(
        service.createSubscription({
          clientId: 'cli123',
          providerId: 'prov123',
          plan: 'INVALID',
          billingCycle: 'MONTHLY',
          paymentMethod: 'CARD',
        })
      ).rejects.toThrow();
    });
  });

  describe('getSubscriptionById', () => {
    it('should get subscription by ID', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);

      const result = await service.getSubscriptionById('sub123');

      expect(result.subscriptionCode).toBe('SUB-001');
    });

    it('should throw error if not found', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(null);

      await expect(service.getSubscriptionById('invalid')).rejects.toThrow();
    });
  });

  describe('listSubscriptions', () => {
    it('should list subscriptions with pagination', async () => {
      vi.spyOn(repository, 'findAll').mockResolvedValue({
        data: [mockSubscription],
        total: 1,
      });

      const result = await service.listSubscriptions(1, 10);

      expect(result.subscriptions).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('updateSubscriptionStatus', () => {
    it('should update status to PAUSED', async () => {
      const paused = { ...mockSubscription, status: 'PAUSED' };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'updateStatus').mockResolvedValue(paused);

      const result = await service.updateSubscriptionStatus('sub123', 'PAUSED');

      expect(result.status).toBe('PAUSED');
    });

    it('should throw error for invalid status', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);

      await expect(service.updateSubscriptionStatus('sub123', 'INVALID')).rejects.toThrow();
    });
  });

  describe('recordPayment', () => {
    it('should record payment', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'recordBillingTransaction').mockResolvedValue(mockSubscription);

      const result = await service.recordPayment('sub123', 999, 'TXN123');

      expect(result.subscriptionCode).toBe('SUB-001');
    });
  });

  describe('cancelSubscription', () => {
    it('should cancel subscription', async () => {
      const cancelled = { ...mockSubscription, status: 'CANCELLED' };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'cancelSubscription').mockResolvedValue(cancelled);

      const result = await service.cancelSubscription('sub123', 'No longer needed');

      expect(result.status).toBe('CANCELLED');
    });
  });

  describe('renewSubscription', () => {
    it('should renew subscription', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'renewSubscription').mockResolvedValue(mockSubscription);

      const result = await service.renewSubscription('sub123');

      expect(result.status).toBe('ACTIVE');
    });

    it('should throw error if auto-renew disabled', async () => {
      const noAutoRenew = { ...mockSubscription, subscription: { autoRenew: false } };
      vi.spyOn(repository, 'findById').mockResolvedValue(noAutoRenew);

      await expect(service.renewSubscription('sub123')).rejects.toThrow();
    });
  });

  describe('upgradePlan', () => {
    it('should upgrade plan', async () => {
      const upgraded = { ...mockSubscription, plan: 'PREMIUM' };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'update').mockResolvedValue(upgraded);

      const result = await service.upgradePlan('sub123', 'PREMIUM');

      expect(result.plan).toBe('PREMIUM');
    });
  });

  describe('downgradePlan', () => {
    it('should downgrade plan', async () => {
      const downgraded = { ...mockSubscription, plan: 'BASIC' };
      vi.spyOn(repository, 'findById').mockResolvedValue(mockSubscription);
      vi.spyOn(repository, 'update').mockResolvedValue(downgraded);

      const result = await service.downgradePlan('sub123', 'BASIC');

      expect(result.plan).toBe('BASIC');
    });
  });

  describe('getStatistics', () => {
    it('should get statistics', async () => {
      const stats = { total: 100, active: 80, totalMRR: 50000 };
      vi.spyOn(repository, 'getStatistics').mockResolvedValue(stats);

      const result = await service.getStatistics();

      expect(result.total).toBe(100);
    });
  });
});

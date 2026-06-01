import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import SubscriptionController from '../../controllers/subscription.controller.js';
import subscriptionRoutes from '../subscription.routes.js';

vi.mock('../../controllers/subscription.controller.js');
vi.mock('../../middleware/auth.middleware.js', () => ({
  authMiddleware: (req: any, res: any, next: any) => {
    req.user = { id: 'user123', role: 'ADMIN' };
    next();
  },
  requireRole: () => (req: any, res: any, next: any) => next(),
}));
vi.mock('../../middleware/rbac.middleware.js', () => ({
  requirePermission: () => (req: any, res: any, next: any) => next(),
}));

describe('Subscription Routes', () => {
  let app: Express;
  let controller: any;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/subscriptions', subscriptionRoutes);

    controller = new SubscriptionController();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /subscriptions', () => {
    it('should create subscription', async () => {
      const mockSub = { _id: 'sub123', subscriptionCode: 'SUB-001', plan: 'STANDARD' };
      vi.spyOn(controller, 'createSubscription').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { subscription: mockSub } });
      });

      const response = await request(app).post('/subscriptions').send({
        clientId: 'cli123',
        providerId: 'prov123',
        plan: 'STANDARD',
        billingCycle: 'MONTHLY',
        paymentMethod: 'CARD',
      });

      expect(response.status).toBe(201);
    });
  });

  describe('GET /subscriptions', () => {
    it('should list subscriptions', async () => {
      const mockList = {
        subscriptions: [{ _id: 'sub1' }],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      vi.spyOn(controller, 'listSubscriptions').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: mockList });
      });

      const response = await request(app).get('/subscriptions');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /subscriptions/:id', () => {
    it('should get subscription by ID', async () => {
      const mockSub = { _id: 'sub123', subscriptionCode: 'SUB-001' };
      vi.spyOn(controller, 'getSubscription').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: mockSub } });
      });

      const response = await request(app).get('/subscriptions/sub123');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /subscriptions/client/:clientId', () => {
    it('should get client subscriptions', async () => {
      const mockList = { subscriptions: [{ _id: 'sub1' }], total: 1 };
      vi.spyOn(controller, 'getClientSubscriptions').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: mockList });
      });

      const response = await request(app).get('/subscriptions/client/cli123');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /subscriptions/provider/:providerId', () => {
    it('should get provider subscriptions', async () => {
      const mockList = { subscriptions: [{ _id: 'sub1' }], total: 1 };
      vi.spyOn(controller, 'getProviderSubscriptions').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: mockList });
      });

      const response = await request(app).get('/subscriptions/provider/prov123');

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /subscriptions/:id/status', () => {
    it('should update status', async () => {
      const updated = { _id: 'sub123', status: 'PAUSED' };
      vi.spyOn(controller, 'updateStatus').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: updated } });
      });

      const response = await request(app).patch('/subscriptions/sub123/status').send({
        status: 'PAUSED',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /subscriptions/:id/payment', () => {
    it('should record payment', async () => {
      const updated = { _id: 'sub123' };
      vi.spyOn(controller, 'recordPayment').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: updated } });
      });

      const response = await request(app)
        .post('/subscriptions/sub123/payment')
        .send({
          amount: 999,
          transactionId: 'TXN123',
        });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /subscriptions/:id/usage', () => {
    it('should update usage', async () => {
      const updated = { _id: 'sub123', usage: { tradesUsed: 50 } };
      vi.spyOn(controller, 'updateUsage').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: updated } });
      });

      const response = await request(app)
        .patch('/subscriptions/sub123/usage')
        .send({
          tradesUsed: 50,
          portfolioValueUsed: 500000,
        });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /subscriptions/:id/renew', () => {
    it('should renew subscription', async () => {
      const renewed = { _id: 'sub123', status: 'ACTIVE' };
      vi.spyOn(controller, 'renewSubscription').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: renewed } });
      });

      const response = await request(app).post('/subscriptions/sub123/renew');

      expect(response.status).toBe(200);
    });
  });

  describe('POST /subscriptions/:id/cancel', () => {
    it('should cancel subscription', async () => {
      const cancelled = { _id: 'sub123', status: 'CANCELLED' };
      vi.spyOn(controller, 'cancelSubscription').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: cancelled } });
      });

      const response = await request(app)
        .post('/subscriptions/sub123/cancel')
        .send({
          reason: 'No longer needed',
        });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /subscriptions/:id/upgrade', () => {
    it('should upgrade plan', async () => {
      const upgraded = { _id: 'sub123', plan: 'PREMIUM' };
      vi.spyOn(controller, 'upgradePlan').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: upgraded } });
      });

      const response = await request(app)
        .post('/subscriptions/sub123/upgrade')
        .send({
          newPlan: 'PREMIUM',
        });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /subscriptions/:id/downgrade', () => {
    it('should downgrade plan', async () => {
      const downgraded = { _id: 'sub123', plan: 'BASIC' };
      vi.spyOn(controller, 'downgradePlan').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscription: downgraded } });
      });

      const response = await request(app)
        .post('/subscriptions/sub123/downgrade')
        .send({
          newPlan: 'BASIC',
        });

      expect(response.status).toBe(200);
    });
  });

  describe('GET /subscriptions/statistics/all', () => {
    it('should get statistics', async () => {
      const stats = { total: 100, active: 80 };
      vi.spyOn(controller, 'getStatistics').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { statistics: stats } });
      });

      const response = await request(app).get('/subscriptions/statistics/all');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /subscriptions/export/all', () => {
    it('should export subscriptions', async () => {
      const subs = [{ _id: 'sub1' }];
      vi.spyOn(controller, 'exportSubscriptions').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { subscriptions: subs, count: 1 } });
      });

      const response = await request(app).get('/subscriptions/export/all');

      expect(response.status).toBe(200);
    });
  });
});

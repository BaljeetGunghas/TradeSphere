import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import ClientController from '../../controllers/client.controller.js';
import clientRoutes from '../client.routes.js';

vi.mock('../../controllers/client.controller.js');
vi.mock('../../middleware/auth.middleware.js', () => ({
  authMiddleware: (req: any, res: any, next: any) => {
    req.user = { id: 'user123', role: 'ADMIN' };
    next();
  },
  requireRole: () => (req: any, res: any, next: any) => next(),
}));
vi.mock('../../middleware/rbac.middleware.js', () => ({
  requirePermission: () => (req: any, res: any, next: any) => next(),
  requireClientAccess: () => (req: any, res: any, next: any) => next(),
}));

describe('Client Routes', () => {
  let app: Express;
  let controller: any;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/clients', clientRoutes);

    controller = new ClientController();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /clients', () => {
    it('should create a new client', async () => {
      const mockClient = { _id: 'cli123', clientCode: 'CLI001', userId: 'user123' };
      vi.spyOn(controller, 'createClient').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { client: mockClient } });
      });

      const response = await request(app).post('/clients').send({
        userId: 'user123',
        riskProfile: 'MODERATE',
        investmentExperience: 'BEGINNER',
        tradingExperience: 1,
      });

      expect(response.status).toBe(201);
    });

    it('should fail with invalid data', async () => {
      const response = await request(app).post('/clients').send({
        userId: '',
        riskProfile: 'INVALID',
      });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /clients', () => {
    it('should list all clients', async () => {
      const mockList = {
        clients: [{ _id: 'cli1' }, { _id: 'cli2' }],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      vi.spyOn(controller, 'listClients').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: mockList });
      });

      const response = await request(app).get('/clients');

      expect(response.status).toBe(200);
    });

    it('should list clients with pagination', async () => {
      vi.spyOn(controller, 'listClients').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { clients: [], total: 0 } });
      });

      const response = await request(app).get('/clients?page=2&limit=20');

      expect(response.status).toBe(200);
    });

    it('should search clients', async () => {
      vi.spyOn(controller, 'listClients').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { clients: [], total: 0 } });
      });

      const response = await request(app).get('/clients?search=CLI001');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /clients/:id', () => {
    it('should get client by ID', async () => {
      const mockClient = { _id: 'cli123', clientCode: 'CLI001' };
      vi.spyOn(controller, 'getClient').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: mockClient } });
      });

      const response = await request(app).get('/clients/cli123');

      expect(response.status).toBe(200);
    });

    it('should return 404 for non-existent client', async () => {
      vi.spyOn(controller, 'getClient').mockImplementation((req: any, res: any) => {
        res.status(404).json({ success: false, error: 'Client not found' });
      });

      const response = await request(app).get('/clients/invalid');

      expect(response.status).toBe(404);
    });
  });

  describe('GET /clients/user/:userId', () => {
    it('should get client by user ID', async () => {
      const mockClient = { _id: 'cli123', userId: 'user123' };
      vi.spyOn(controller, 'getClientByUserId').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: mockClient } });
      });

      const response = await request(app).get('/clients/user/user123');

      expect(response.status).toBe(200);
    });
  });

  describe('PUT /clients/:id', () => {
    it('should update client', async () => {
      const updated = { _id: 'cli123', riskProfile: 'AGGRESSIVE' };
      vi.spyOn(controller, 'updateClient').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: updated } });
      });

      const response = await request(app).put('/clients/cli123').send({
        riskProfile: 'AGGRESSIVE',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /clients/:id/status', () => {
    it('should update client status', async () => {
      const updated = { _id: 'cli123', accountStatus: 'INACTIVE' };
      vi.spyOn(controller, 'updateStatus').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: updated } });
      });

      const response = await request(app).patch('/clients/cli123/status').send({
        status: 'INACTIVE',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /clients/:id/verify', () => {
    it('should verify client', async () => {
      const verified = { _id: 'cli123', verificationStatus: 'VERIFIED' };
      vi.spyOn(controller, 'verifyClient').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: verified } });
      });

      const response = await request(app).patch('/clients/cli123/verify').send({
        status: 'VERIFIED',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /clients/:id/kyc', () => {
    it('should update KYC status', async () => {
      const updated = { _id: 'cli123', kycStatus: 'APPROVED' };
      vi.spyOn(controller, 'updateKyc').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: updated } });
      });

      const response = await request(app).patch('/clients/cli123/kyc').send({
        status: 'APPROVED',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /clients/:id/risk-profile', () => {
    it('should update risk profile', async () => {
      const updated = { _id: 'cli123', riskProfile: 'CONSERVATIVE' };
      vi.spyOn(controller, 'updateRiskProfile').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: updated } });
      });

      const response = await request(app).patch('/clients/cli123/risk-profile').send({
        riskProfile: 'CONSERVATIVE',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /clients/:id/preferences', () => {
    it('should update preferences', async () => {
      const updated = { _id: 'cli123', preferences: { language: 'en' } };
      vi.spyOn(controller, 'updatePreferences').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { client: updated } });
      });

      const response = await request(app).patch('/clients/cli123/preferences').send({
        language: 'en',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /clients/:id', () => {
    it('should delete client', async () => {
      vi.spyOn(controller, 'deleteClient').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: {} });
      });

      const response = await request(app).delete('/clients/cli123');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /clients/:id/statistics', () => {
    it('should get statistics', async () => {
      const stats = { total: 100, active: 80, verified: 75, kycApproved: 70 };
      vi.spyOn(controller, 'getStatistics').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { statistics: stats } });
      });

      const response = await request(app).get('/clients/cli123/statistics');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /clients/:id/dashboard', () => {
    it('should get dashboard', async () => {
      const dashboard = { clientCode: 'CLI001', riskProfile: 'MODERATE' };
      vi.spyOn(controller, 'getDashboard').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { dashboard } });
      });

      const response = await request(app).get('/clients/cli123/dashboard');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /clients/export/all', () => {
    it('should export clients', async () => {
      const clients = [{ clientCode: 'CLI001', riskProfile: 'MODERATE' }];
      vi.spyOn(controller, 'exportClients').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { clients, count: 1 } });
      });

      const response = await request(app).get('/clients/export/all');

      expect(response.status).toBe(200);
    });
  });
});

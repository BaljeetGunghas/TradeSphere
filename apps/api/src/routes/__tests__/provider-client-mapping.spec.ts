import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import ProviderClientMappingController from '../../controllers/provider-client-mapping.controller.js';
import mappingRoutes from '../provider-client-mapping.routes.js';

vi.mock('../../controllers/provider-client-mapping.controller.js');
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

describe('Provider-Client Mapping Routes', () => {
  let app: Express;
  let controller: any;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/mappings', mappingRoutes);

    controller = new ProviderClientMappingController();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /mappings', () => {
    it('should assign client to provider', async () => {
      const mockMapping = { _id: 'map123', providerId: 'prov123', clientId: 'cli123' };
      vi.spyOn(controller, 'assignClient').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { mapping: mockMapping } });
      });

      const response = await request(app).post('/mappings').send({
        providerId: 'prov123',
        clientId: 'cli123',
        commissionRate: 2,
      });

      expect(response.status).toBe(201);
    });
  });

  describe('GET /mappings', () => {
    it('should list mappings', async () => {
      const mockList = {
        mappings: [{ _id: 'map1' }, { _id: 'map2' }],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      vi.spyOn(controller, 'listMappings').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: mockList });
      });

      const response = await request(app).get('/mappings');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /mappings/:id', () => {
    it('should get mapping by ID', async () => {
      const mockMapping = { _id: 'map123', providerId: 'prov123', clientId: 'cli123' };
      vi.spyOn(controller, 'getMapping').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { mapping: mockMapping } });
      });

      const response = await request(app).get('/mappings/map123');

      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /mappings/:providerId/:clientId', () => {
    it('should unassign client from provider', async () => {
      vi.spyOn(controller, 'unassignClient').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: {} });
      });

      const response = await request(app).delete('/mappings/prov123/cli123');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /mappings/provider/:providerId/clients', () => {
    it('should get provider clients', async () => {
      const mockResult = {
        mappings: [{ _id: 'map1' }],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      vi.spyOn(controller, 'getProviderClients').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: mockResult });
      });

      const response = await request(app).get('/mappings/provider/prov123/clients');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /mappings/client/:clientId/providers', () => {
    it('should get client providers', async () => {
      const mockResult = {
        mappings: [{ _id: 'map1' }],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      vi.spyOn(controller, 'getClientProviders').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: mockResult });
      });

      const response = await request(app).get('/mappings/client/cli123/providers');

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /mappings/:id/status', () => {
    it('should update mapping status', async () => {
      const updated = { _id: 'map123', assignmentStatus: 'INACTIVE' };
      vi.spyOn(controller, 'updateMappingStatus').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { mapping: updated } });
      });

      const response = await request(app).patch('/mappings/map123/status').send({
        status: 'INACTIVE',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /mappings/:id/commission', () => {
    it('should update commission', async () => {
      const updated = { _id: 'map123', commissionRate: 3 };
      vi.spyOn(controller, 'updateCommission').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { mapping: updated } });
      });

      const response = await request(app).patch('/mappings/map123/commission').send({
        commissionType: 'PERCENTAGE',
        commissionRate: 3,
      });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /mappings/:id/record-transaction', () => {
    it('should record transaction', async () => {
      const updated = { _id: 'map123', statistics: { totalTrades: 1 } };
      vi.spyOn(controller, 'recordTransaction').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { mapping: updated } });
      });

      const response = await request(app)
        .post('/mappings/map123/record-transaction')
        .send({
          tradeSize: 5000,
          commission: 100,
        });

      expect(response.status).toBe(200);
    });
  });

  describe('PATCH /mappings/:id/preferences', () => {
    it('should update preferences', async () => {
      const updated = { _id: 'map123', preferences: { language: 'en' } };
      vi.spyOn(controller, 'updatePreferences').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { mapping: updated } });
      });

      const response = await request(app).patch('/mappings/map123/preferences').send({
        communicationPreference: 'EMAIL',
      });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /mappings/bulk/assign', () => {
    it('should bulk assign clients', async () => {
      const mappings = [{ _id: 'map1' }, { _id: 'map2' }];
      vi.spyOn(controller, 'bulkAssignClients').mockImplementation((req: any, res: any) => {
        res.status(201).json({ success: true, data: { mappings, count: 2 } });
      });

      const response = await request(app).post('/mappings/bulk/assign').send({
        providerId: 'prov123',
        clientIds: ['cli1', 'cli2'],
      });

      expect(response.status).toBe(201);
    });
  });

  describe('GET /mappings/statistics/all', () => {
    it('should get statistics', async () => {
      const stats = { total: 100, active: 80, inactive: 20 };
      vi.spyOn(controller, 'getStatistics').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { statistics: stats } });
      });

      const response = await request(app).get('/mappings/statistics/all');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /mappings/:providerId/statistics', () => {
    it('should get provider statistics', async () => {
      const stats = { totalClients: 50, activeClients: 45 };
      vi.spyOn(controller, 'getProviderStatistics').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { statistics: stats } });
      });

      const response = await request(app).get('/mappings/prov123/statistics');

      expect(response.status).toBe(200);
    });
  });

  describe('GET /mappings/export/all', () => {
    it('should export mappings', async () => {
      const mappings = [{ _id: 'map1' }];
      vi.spyOn(controller, 'exportMappings').mockImplementation((req: any, res: any) => {
        res.status(200).json({ success: true, data: { mappings, count: 1 } });
      });

      const response = await request(app).get('/mappings/export/all');

      expect(response.status).toBe(200);
    });
  });
});

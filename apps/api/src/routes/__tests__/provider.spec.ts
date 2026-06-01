import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import providerRoutes from '../provider.routes.js';

describe('Provider Routes', () => {
  let app: Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use((req: any, res, next) => {
      req.user = {
        userId: 'user123',
        role: 'SUPER_ADMIN',
        email: 'admin@test.com',
      };
      next();
    });
    app.use('/providers', providerRoutes);
  });

  describe('POST /providers', () => {
    it('should create a new provider', async () => {
      const providerData = {
        userId: 'user123',
        businessName: 'Tech Solutions',
        displayName: 'Tech',
        experienceYears: 5,
      };

      const response = await request(app)
        .post('/providers')
        .set('Authorization', 'Bearer token123')
        .send(providerData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on invalid business name', async () => {
      const providerData = {
        userId: 'user123',
        businessName: 'T',
        displayName: 'Tech',
        experienceYears: 5,
      };

      const response = await request(app)
        .post('/providers')
        .set('Authorization', 'Bearer token123')
        .send(providerData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on negative experience years', async () => {
      const providerData = {
        userId: 'user123',
        businessName: 'Tech Solutions',
        displayName: 'Tech',
        experienceYears: -1,
      };

      const response = await request(app)
        .post('/providers')
        .set('Authorization', 'Bearer token123')
        .send(providerData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /providers', () => {
    it('should list providers', async () => {
      const response = await request(app)
        .get('/providers')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/providers?page=1&limit=10')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support search', async () => {
      const response = await request(app)
        .get('/providers?search=tech')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support status filter', async () => {
      const response = await request(app)
        .get('/providers?status=ACTIVE')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support verified filter', async () => {
      const response = await request(app)
        .get('/providers?verified=true')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /providers/:id', () => {
    it('should get provider by ID', async () => {
      const response = await request(app)
        .get('/providers/prov-id-123')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /providers/user/:userId', () => {
    it('should get provider by user ID', async () => {
      const response = await request(app)
        .get('/providers/user/user-id-123')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PUT /providers/:id', () => {
    it('should update provider', async () => {
      const updateData = {
        displayName: 'Updated Tech',
        bio: 'Updated bio',
      };

      const response = await request(app)
        .put('/providers/prov-id-123')
        .set('Authorization', 'Bearer token123')
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PATCH /providers/:id/status', () => {
    it('should update provider status', async () => {
      const response = await request(app)
        .patch('/providers/prov-id-123/status')
        .set('Authorization', 'Bearer token123')
        .send({ status: 'INACTIVE' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on invalid status', async () => {
      const response = await request(app)
        .patch('/providers/prov-id-123/status')
        .set('Authorization', 'Bearer token123')
        .send({ status: 'INVALID' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PATCH /providers/:id/verify', () => {
    it('should verify provider', async () => {
      const response = await request(app)
        .patch('/providers/prov-id-123/verify')
        .set('Authorization', 'Bearer token123')
        .send({ status: 'VERIFIED' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PATCH /providers/:id/kyc', () => {
    it('should update KYC status', async () => {
      const response = await request(app)
        .patch('/providers/prov-id-123/kyc')
        .set('Authorization', 'Bearer token123')
        .send({ status: 'APPROVED' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PATCH /providers/:id/settings', () => {
    it('should update provider settings', async () => {
      const settings = {
        autoTradeAllocation: true,
        maxAllocationPercentage: 80,
      };

      const response = await request(app)
        .patch('/providers/prov-id-123/settings')
        .set('Authorization', 'Bearer token123')
        .send(settings);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('DELETE /providers/:id', () => {
    it('should delete provider', async () => {
      const response = await request(app)
        .delete('/providers/prov-id-123')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /providers/:id/statistics', () => {
    it('should get provider statistics', async () => {
      const response = await request(app)
        .get('/providers/prov-id-123/statistics')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /providers/:id/dashboard', () => {
    it('should get provider dashboard', async () => {
      const response = await request(app)
        .get('/providers/prov-id-123/dashboard')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /providers/:id/public', () => {
    it('should get public profile', async () => {
      const response = await request(app)
        .get('/providers/prov-id-123/public');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /providers/export/all', () => {
    it('should export providers', async () => {
      const response = await request(app)
        .get('/providers/export/all')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

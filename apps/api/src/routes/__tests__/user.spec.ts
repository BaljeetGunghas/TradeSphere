import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import userRoutes from '../user.routes.js';

describe('User Routes', () => {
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
    app.use('/users', userRoutes);
  });

  describe('POST /users', () => {
    it('should create a new user', async () => {
      const userData = {
        email: 'newuser@example.com',
        phone: '9999999999',
        password: 'Test@1234567',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      const response = await request(app)
        .post('/users')
        .set('Authorization', 'Bearer token123')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        phone: '9999999999',
        password: 'Test@1234567',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      const response = await request(app)
        .post('/users')
        .set('Authorization', 'Bearer token123')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on invalid phone', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '123',
        password: 'Test@1234567',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      const response = await request(app)
        .post('/users')
        .set('Authorization', 'Bearer token123')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on weak password', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'weak',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      const response = await request(app)
        .post('/users')
        .set('Authorization', 'Bearer token123')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /users', () => {
    it('should list users', async () => {
      const response = await request(app)
        .get('/users')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/users?page=1&limit=10')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support search', async () => {
      const response = await request(app)
        .get('/users?search=john')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support role filter', async () => {
      const response = await request(app)
        .get('/users?role=ADMIN')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support status filter', async () => {
      const response = await request(app)
        .get('/users?status=ACTIVE')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /users/:id', () => {
    it('should get user by ID', async () => {
      const response = await request(app)
        .get('/users/user-id-123')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /users/uuid/:uuid', () => {
    it('should get user by UUID', async () => {
      const response = await request(app)
        .get('/users/uuid/uuid-123')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PUT /users/:id', () => {
    it('should update user', async () => {
      const updateData = {
        firstName: 'Jane',
        lastName: 'Smith',
      };

      const response = await request(app)
        .put('/users/user-id-123')
        .set('Authorization', 'Bearer token123')
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PATCH /users/:id/profile', () => {
    it('should update user profile', async () => {
      const profileData = {
        bio: 'Updated bio',
        city: 'Delhi',
      };

      const response = await request(app)
        .patch('/users/user-id-123/profile')
        .set('Authorization', 'Bearer token123')
        .send(profileData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('PATCH /users/:id/status', () => {
    it('should update user status', async () => {
      const response = await request(app)
        .patch('/users/user-id-123/status')
        .set('Authorization', 'Bearer token123')
        .send({ status: 'INACTIVE' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on invalid status', async () => {
      const response = await request(app)
        .patch('/users/user-id-123/status')
        .set('Authorization', 'Bearer token123')
        .send({ status: 'INVALID' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete user', async () => {
      const response = await request(app)
        .delete('/users/user-id-123')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /users/:id/role', () => {
    it('should assign role to user', async () => {
      const response = await request(app)
        .post('/users/user-id-123/role')
        .set('Authorization', 'Bearer token123')
        .send({ roleCode: 'ADMIN' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /users/bulk/activate', () => {
    it('should bulk activate users', async () => {
      const response = await request(app)
        .post('/users/bulk/activate')
        .set('Authorization', 'Bearer token123')
        .send({ userIds: ['user1', 'user2'] });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on empty userIds', async () => {
      const response = await request(app)
        .post('/users/bulk/activate')
        .set('Authorization', 'Bearer token123')
        .send({ userIds: [] });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /users/bulk/deactivate', () => {
    it('should bulk deactivate users', async () => {
      const response = await request(app)
        .post('/users/bulk/deactivate')
        .set('Authorization', 'Bearer token123')
        .send({ userIds: ['user1', 'user2'] });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /users/bulk/delete', () => {
    it('should bulk delete users', async () => {
      const response = await request(app)
        .post('/users/bulk/delete')
        .set('Authorization', 'Bearer token123')
        .send({ userIds: ['user1', 'user2'] });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /users/statistics/summary', () => {
    it('should get user statistics', async () => {
      const response = await request(app)
        .get('/users/statistics/summary')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /users/export/all', () => {
    it('should export users', async () => {
      const response = await request(app)
        .get('/users/export/all')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

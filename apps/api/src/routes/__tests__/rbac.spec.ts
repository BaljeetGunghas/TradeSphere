import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import rbacRoutes from '../rbac.routes.js';

describe('RBAC Routes', () => {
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
    app.use('/rbac', rbacRoutes);
  });

  describe('GET /rbac/roles', () => {
    it('should return roles list', async () => {
      const response = await request(app)
        .get('/rbac/roles')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/rbac/roles?page=1&limit=10')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /rbac/roles/:code', () => {
    it('should return role by code', async () => {
      const response = await request(app)
        .get('/rbac/roles/ADMIN')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /rbac/roles', () => {
    it('should create a new role', async () => {
      const roleData = {
        code: 'CUSTOM_ROLE',
        name: 'Custom Role',
        description: 'A custom role',
        permissions: ['USER_VIEW', 'CLIENT_VIEW'],
      };

      const response = await request(app)
        .post('/rbac/roles')
        .set('Authorization', 'Bearer token123')
        .send(roleData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on invalid role code', async () => {
      const roleData = {
        code: 'invalid-role',
        name: 'Custom Role',
      };

      const response = await request(app)
        .post('/rbac/roles')
        .set('Authorization', 'Bearer token123')
        .send(roleData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on missing name', async () => {
      const roleData = {
        code: 'CUSTOM_ROLE',
      };

      const response = await request(app)
        .post('/rbac/roles')
        .set('Authorization', 'Bearer token123')
        .send(roleData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /rbac/roles/:id', () => {
    it('should update a role', async () => {
      const updateData = {
        name: 'Updated Role',
        description: 'Updated description',
      };

      const response = await request(app)
        .put('/rbac/roles/role-id-123')
        .set('Authorization', 'Bearer token123')
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('DELETE /rbac/roles/:id', () => {
    it('should delete a role', async () => {
      const response = await request(app)
        .delete('/rbac/roles/role-id-123')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /rbac/roles/:roleId/permissions/:permissionCode', () => {
    it('should grant permission to role', async () => {
      const response = await request(app)
        .post('/rbac/roles/role-id-123/permissions/USER_CREATE')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('DELETE /rbac/roles/:roleId/permissions/:permissionCode', () => {
    it('should revoke permission from role', async () => {
      const response = await request(app)
        .delete('/rbac/roles/role-id-123/permissions/USER_CREATE')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /rbac/permissions', () => {
    it('should return all permissions', async () => {
      const response = await request(app)
        .get('/rbac/permissions')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/rbac/permissions?page=1&limit=10')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /rbac/permissions/category/:category', () => {
    it('should return permissions by category', async () => {
      const response = await request(app)
        .get('/rbac/permissions/category/USER')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /rbac/check-permission', () => {
    it('should check user permission', async () => {
      const response = await request(app)
        .post('/rbac/check-permission')
        .set('Authorization', 'Bearer token123')
        .send({ permissionCode: 'USER_CREATE' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on missing permissionCode', async () => {
      const response = await request(app)
        .post('/rbac/check-permission')
        .set('Authorization', 'Bearer token123')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /rbac/check-permissions', () => {
    it('should check multiple permissions', async () => {
      const response = await request(app)
        .post('/rbac/check-permissions')
        .set('Authorization', 'Bearer token123')
        .send({
          permissionCodes: ['USER_CREATE', 'USER_UPDATE'],
          requireAll: false,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /rbac/me/permissions', () => {
    it('should return current user permissions', async () => {
      const response = await request(app)
        .get('/rbac/me/permissions')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /rbac/users/:userId/role', () => {
    it('should assign role to user', async () => {
      const response = await request(app)
        .post('/rbac/users/user-id-123/role')
        .set('Authorization', 'Bearer token123')
        .send({ roleCode: 'ADMIN' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on invalid role code', async () => {
      const response = await request(app)
        .post('/rbac/users/user-id-123/role')
        .set('Authorization', 'Bearer token123')
        .send({ roleCode: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /rbac/initialize', () => {
    it('should initialize default roles and permissions', async () => {
      const response = await request(app)
        .post('/rbac/initialize')
        .set('Authorization', 'Bearer token123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

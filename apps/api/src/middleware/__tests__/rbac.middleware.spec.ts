import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import {
  requirePermission,
  requireAllPermissions,
  requireProviderAccess,
  requireClientAccess,
} from '../rbac.middleware.js';
import RbacService from '../../services/rbac.service.js';

vi.mock('../../services/rbac.service.js');

describe('RBAC Middleware', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = {
      params: {},
      body: {},
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    next = vi.fn();
  });

  describe('requirePermission', () => {
    it('should call next if user has permission', async () => {
      (req as any).user = { userId: 'user123' };
      const rbacService = vi.mocked(RbacService);
      rbacService.prototype.hasAnyPermission = vi.fn().mockResolvedValue(true);

      const middleware = requirePermission('USER_CREATE');
      await middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should return 403 if user lacks permission', async () => {
      (req as any).user = { userId: 'user123' };
      const rbacService = vi.mocked(RbacService);
      rbacService.prototype.hasAnyPermission = vi.fn().mockResolvedValue(false);

      const middleware = requirePermission('USER_CREATE');
      await middleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalled();
    });

    it('should return 401 if user not authenticated', async () => {
      req = {};

      const middleware = requirePermission('USER_CREATE');
      await middleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should check multiple permissions with OR logic', async () => {
      (req as any).user = { userId: 'user123' };
      const rbacService = vi.mocked(RbacService);
      rbacService.prototype.hasAnyPermission = vi.fn().mockResolvedValue(true);

      const middleware = requirePermission('USER_CREATE', 'USER_UPDATE');
      await middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('requireAllPermissions', () => {
    it('should call next if user has all permissions', async () => {
      (req as any).user = { userId: 'user123' };
      const rbacService = vi.mocked(RbacService);
      rbacService.prototype.hasAllPermissions = vi.fn().mockResolvedValue(true);

      const middleware = requireAllPermissions('USER_CREATE', 'USER_UPDATE');
      await middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should return 403 if user lacks any permission', async () => {
      (req as any).user = { userId: 'user123' };
      const rbacService = vi.mocked(RbacService);
      rbacService.prototype.hasAllPermissions = vi.fn().mockResolvedValue(false);

      const middleware = requireAllPermissions('USER_CREATE', 'USER_UPDATE');
      await middleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe('requireProviderAccess', () => {
    it('should allow SUPER_ADMIN access', () => {
      (req as any).user = { userId: 'user123', role: 'SUPER_ADMIN' };
      req.params = { providerId: 'provider-1' };

      requireProviderAccess(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should allow provider to access own data', () => {
      (req as any).user = { userId: 'user123', role: 'SERVICE_PROVIDER' };
      req.params = { providerId: 'user123' };

      requireProviderAccess(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should deny provider access to other providers', () => {
      (req as any).user = { userId: 'user123', role: 'SERVICE_PROVIDER' };
      req.params = { providerId: 'provider-2' };

      requireProviderAccess(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should deny unauthenticated access', () => {
      req = { params: { providerId: 'provider-1' } };

      requireProviderAccess(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('requireClientAccess', () => {
    it('should allow SUPER_ADMIN access', () => {
      (req as any).user = { userId: 'user123', role: 'SUPER_ADMIN' };
      req.params = { clientId: 'client-1' };

      requireClientAccess(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should allow client to access own data', () => {
      (req as any).user = { userId: 'user123', role: 'CLIENT' };
      req.params = { clientId: 'user123' };

      requireClientAccess(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should deny client access to other clients', () => {
      (req as any).user = { userId: 'user123', role: 'CLIENT' };
      req.params = { clientId: 'client-2' };

      requireClientAccess(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should allow ADMIN access to any client', () => {
      (req as any).user = { userId: 'admin123', role: 'ADMIN' };
      req.params = { clientId: 'client-1' };

      requireClientAccess(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });
  });
});

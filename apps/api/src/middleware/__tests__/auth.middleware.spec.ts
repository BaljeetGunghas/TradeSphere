/**
 * Authentication Middleware Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { authMiddleware, requireRole, requirePermission, requireOwnerOrAdmin } from '../auth.middleware.js';
import { JWTService } from '../../utils/jwt.js';

vi.mock('../../utils/jwt.js');

describe('Auth Middleware', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = {
      headers: {},
      get: vi.fn(),
    };

    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    next = vi.fn();
  });

  describe('authMiddleware', () => {
    it('should throw error if no authorization header', () => {
      authMiddleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalled();
    });

    it('should throw error if bearer token is missing', () => {
      req.headers = { authorization: 'InvalidToken' };

      authMiddleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalled();
    });

    it('should set user on request if token is valid', () => {
      const mockPayload = {
        userId: 'user123',
        email: 'test@example.com',
        role: 'CLIENT',
        uuid: 'uuid-123',
        tenantId: 'tenant-123',
      };

      req.headers = { authorization: 'Bearer valid_token' };
      vi.mocked(JWTService.verifyAccessToken).mockReturnValue(mockPayload as any);

      authMiddleware(req as Request, res as Response, next);

      expect((req as any).user).toEqual(mockPayload);
      expect(next).toHaveBeenCalled();
    });

    it('should handle expired token', () => {
      req.headers = { authorization: 'Bearer expired_token' };
      vi.mocked(JWTService.verifyAccessToken).mockImplementation(() => {
        throw new Error('ACCESS_TOKEN_EXPIRED');
      });

      authMiddleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('requireRole', () => {
    it('should pass if user has required role', () => {
      (req as any).user = { role: 'ADMIN', userId: 'user123' };

      const middleware = requireRole('ADMIN', 'SUPER_ADMIN');
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should reject if user does not have required role', () => {
      (req as any).user = { role: 'CLIENT', userId: 'user123' };

      const middleware = requireRole('ADMIN', 'SUPER_ADMIN');
      middleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalled();
    });

    it('should reject if no user is authenticated', () => {
      req = {};

      const middleware = requireRole('ADMIN');
      middleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe('requirePermission', () => {
    it('should pass if user has required permission', () => {
      (req as any).user = { permissions: ['read:users', 'write:users'] };

      const middleware = requirePermission('read:users');
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should reject if user does not have required permission', () => {
      (req as any).user = { permissions: ['read:users'] };

      const middleware = requirePermission('delete:users');
      middleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should allow multiple permissions (OR logic)', () => {
      (req as any).user = { permissions: ['read:users'] };

      const middleware = requirePermission('delete:users', 'read:users');
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('requireOwnerOrAdmin', () => {
    it('should pass if user is the resource owner', () => {
      (req as any).user = { userId: 'user123', role: 'CLIENT' };
      req.params = { userId: 'user123' };

      const middleware = requireOwnerOrAdmin;
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should pass if user is admin', () => {
      (req as any).user = { userId: 'user123', role: 'ADMIN' };
      req.params = { userId: 'other_user' };

      const middleware = requireOwnerOrAdmin;
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should pass if user is super admin', () => {
      (req as any).user = { userId: 'user123', role: 'SUPER_ADMIN' };
      req.params = { userId: 'other_user' };

      const middleware = requireOwnerOrAdmin;
      middleware(req as Request, res as Response, next);

      expect(next).toHaveBeenCalled();
    });

    it('should reject if user is neither owner nor admin', () => {
      (req as any).user = { userId: 'user123', role: 'CLIENT' };
      req.params = { userId: 'other_user' };

      const middleware = requireOwnerOrAdmin;
      middleware(req as Request, res as Response, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });
});

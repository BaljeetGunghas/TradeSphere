/**
 * Authentication Middleware
 * JWT verification and user context injection
 */

import type { Request, Response, NextFunction } from 'express';
import { JWTService } from '../utils/jwt.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('AuthMiddleware');

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('NO_TOKEN', 'Access token is missing', 401);
    }

    const token = authHeader.substring(7);

    try {
      const payload = JWTService.verifyAccessToken(token);
      (req as any).user = payload;
      next();
    } catch (error: any) {
      if (error.message === 'ACCESS_TOKEN_EXPIRED') {
        throw new AppError('TOKEN_EXPIRED', 'Access token has expired', 401);
      }
      if (error.message === 'INVALID_ACCESS_TOKEN') {
        throw new AppError('INVALID_TOKEN', 'Invalid access token', 401);
      }
      throw error;
    }
  } catch (error) {
    logger.warn('Auth middleware error', { error: (error as any).message });
    const appError = error instanceof AppError ? error : new AppError('AUTH_ERROR', 'Authentication failed', 401);
    res.status(appError.statusCode).json({
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
      },
    });
  }
}

export function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const payload = JWTService.verifyAccessToken(token);
        (req as any).user = payload;
      } catch (error) {
        logger.debug('Optional auth failed, continuing without user context', { error: (error as any).message });
      }
    }

    next();
  } catch (error) {
    logger.error('Optional auth middleware error', error);
    next();
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userRole = (req as any).user?.role;

      if (!userRole) {
        throw new AppError('NO_USER', 'User not authenticated', 401);
      }

      if (!roles.includes(userRole)) {
        throw new AppError('FORBIDDEN', 'Insufficient permissions', 403, {
          required: roles,
          current: userRole,
        });
      }

      next();
    } catch (error) {
      logger.warn('Role check failed', { error: (error as any).message });
      const appError = error instanceof AppError ? error : new AppError('ROLE_CHECK_ERROR', 'Role check failed', 403);
      res.status(appError.statusCode).json({
        success: false,
        error: {
          code: appError.code,
          message: appError.message,
          details: appError.details,
        },
      });
    }
  };
}

export function requirePermission(...permissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const userPermissions = (req as any).user?.permissions || [];

      const hasPermission = permissions.some(p => userPermissions.includes(p));
      if (!hasPermission) {
        throw new AppError('FORBIDDEN', 'Insufficient permissions', 403, {
          required: permissions,
        });
      }

      next();
    } catch (error) {
      logger.warn('Permission check failed', { error: (error as any).message });
      const appError = error instanceof AppError ? error : new AppError('PERMISSION_ERROR', 'Permission check failed', 403);
      res.status(appError.statusCode).json({
        success: false,
        error: {
          code: appError.code,
          message: appError.message,
          details: appError.details,
        },
      });
    }
  };
}

export function requireTenantAccess(req: Request, res: Response, next: NextFunction): void {
  try {
    const userTenantId = (req as any).user?.tenantId;
    const requestTenantId = req.params.tenantId || req.body.tenantId;

    if (!userTenantId) {
      throw new AppError('NO_TENANT', 'User tenant not found', 401);
    }

    if (userTenantId !== requestTenantId) {
      throw new AppError('TENANT_MISMATCH', 'Cannot access other tenant resources', 403);
    }

    next();
  } catch (error) {
    logger.warn('Tenant access check failed', { error: (error as any).message });
    const appError = error instanceof AppError ? error : new AppError('TENANT_ERROR', 'Tenant access denied', 403);
    res.status(appError.statusCode).json({
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
      },
    });
  }
}

export function requireOwnerOrAdmin(req: Request, res: Response, next: NextFunction): void {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const resourceOwnerId = req.params.userId || req.params.id;

    if (!userId) {
      throw new AppError('NO_USER', 'User not authenticated', 401);
    }

    if (userId !== resourceOwnerId && !['SUPER_ADMIN', 'ADMIN'].includes(userRole)) {
      throw new AppError('FORBIDDEN', 'Cannot access this resource', 403);
    }

    next();
  } catch (error) {
    logger.warn('Owner check failed', { error: (error as any).message });
    const appError = error instanceof AppError ? error : new AppError('OWNER_CHECK_ERROR', 'Owner check failed', 403);
    res.status(appError.statusCode).json({
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
      },
    });
  }
}

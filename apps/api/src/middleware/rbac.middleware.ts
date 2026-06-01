import type { Request, Response, NextFunction } from 'express';
import RbacService from '../services/rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('RbacMiddleware');
const rbacService = new RbacService();

export function requirePermission(...permissionCodes: string[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('NO_USER', 'User not authenticated', 401);
      }

      const hasPermission = await rbacService.hasAnyPermission(userId, permissionCodes);
      if (!hasPermission) {
        throw new AppError('FORBIDDEN', 'Insufficient permissions', 403, {
          required: permissionCodes,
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

export function requireAllPermissions(...permissionCodes: string[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('NO_USER', 'User not authenticated', 401);
      }

      const hasAllPermissions = await rbacService.hasAllPermissions(userId, permissionCodes);
      if (!hasAllPermissions) {
        throw new AppError('FORBIDDEN', 'Insufficient permissions', 403, {
          required: permissionCodes,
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

export function requireTenantPermission(req: Request, res: Response, next: NextFunction): void {
  try {
    const userId = (req as any).user?.userId;
    const userTenantId = (req as any).user?.tenantId;
    const requestTenantId = req.params.tenantId || req.body.tenantId;

    if (!userId) {
      throw new AppError('NO_USER', 'User not authenticated', 401);
    }

    if (!userTenantId) {
      throw new AppError('NO_TENANT', 'User tenant not found', 401);
    }

    if (userTenantId !== requestTenantId) {
      throw new AppError('TENANT_MISMATCH', 'Cannot access other tenant resources', 403);
    }

    next();
  } catch (error) {
    logger.warn('Tenant permission check failed', { error: (error as any).message });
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

export function requireResourceAccess(resource: string, action: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('NO_USER', 'User not authenticated', 401);
      }

      const canAccess = await rbacService.canAccessResource(userId, resource, action);
      if (!canAccess) {
        throw new AppError('FORBIDDEN', `Cannot ${action} ${resource}`, 403);
      }

      next();
    } catch (error) {
      logger.warn('Resource access check failed', { error: (error as any).message });
      const appError = error instanceof AppError ? error : new AppError('RESOURCE_ERROR', 'Resource access denied', 403);
      res.status(appError.statusCode).json({
        success: false,
        error: {
          code: appError.code,
          message: appError.message,
        },
      });
    }
  };
}

export function requireProviderAccess(req: Request, res: Response, next: NextFunction): void {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const providerId = req.params.providerId || req.body.providerId;

    if (!userId) {
      throw new AppError('NO_USER', 'User not authenticated', 401);
    }

    if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
      return next();
    }

    if (userRole === 'SERVICE_PROVIDER' && userId === providerId) {
      return next();
    }

    throw new AppError('FORBIDDEN', 'Cannot access this provider', 403);
  } catch (error) {
    logger.warn('Provider access check failed', { error: (error as any).message });
    const appError = error instanceof AppError ? error : new AppError('PROVIDER_ERROR', 'Provider access denied', 403);
    res.status(appError.statusCode).json({
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
      },
    });
  }
}

export function requireClientAccess(req: Request, res: Response, next: NextFunction): void {
  try {
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;
    const clientId = req.params.clientId || req.body.clientId;

    if (!userId) {
      throw new AppError('NO_USER', 'User not authenticated', 401);
    }

    if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
      return next();
    }

    if (userRole === 'CLIENT' && userId === clientId) {
      return next();
    }

    throw new AppError('FORBIDDEN', 'Cannot access this client', 403);
  } catch (error) {
    logger.warn('Client access check failed', { error: (error as any).message });
    const appError = error instanceof AppError ? error : new AppError('CLIENT_ERROR', 'Client access denied', 403);
    res.status(appError.statusCode).json({
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
      },
    });
  }
}

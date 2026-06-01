import type { Request, Response } from 'express';
import RbacService from '../services/rbac.service.js';
import RoleRepository from '../database/repositories/RoleRepository.js';
import PermissionRepository from '../database/repositories/PermissionRepository.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('RbacController');

export class RbacController {
  private rbacService: RbacService;
  private roleRepository: RoleRepository;
  private permissionRepository: PermissionRepository;

  constructor() {
    this.rbacService = new RbacService();
    this.roleRepository = new RoleRepository();
    this.permissionRepository = new PermissionRepository();
  }

  async getAllRoles(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const includeInactive = req.query.includeInactive === 'true';

      const result = await this.roleRepository.findAllPaginated(page, limit, includeInactive);

      res.status(200).json(
        createSuccessResponse(result, 'Roles retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting all roles', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ROLES_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getRoleByCode(req: Request, res: Response): Promise<void> {
    try {
      const { code } = req.params;

      const role = await this.roleRepository.findByCode(code);
      if (!role) {
        throw new AppError('ROLE_NOT_FOUND', 'Role not found', 404);
      }

      res.status(200).json(
        createSuccessResponse({ role }, 'Role retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting role by code', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ROLE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async createRole(req: Request, res: Response): Promise<void> {
    try {
      const { code, name, description, permissions } = req.body;

      const existing = await this.roleRepository.findByCode(code);
      if (existing) {
        throw new AppError('ROLE_EXISTS', 'Role already exists', 409);
      }

      const role = await this.roleRepository.create({
        code: code.toUpperCase(),
        name,
        description,
        permissions: permissions || [],
        isSystemRole: false,
      });

      res.status(201).json(
        createSuccessResponse({ role }, 'Role created successfully')
      );
    } catch (error) {
      logger.error('Error creating role', error);
      const appError = error instanceof AppError ? error : new AppError('CREATE_ROLE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      const role = await this.roleRepository.update(id, { name, description });
      if (!role) {
        throw new AppError('ROLE_NOT_FOUND', 'Role not found', 404);
      }

      res.status(200).json(
        createSuccessResponse({ role }, 'Role updated successfully')
      );
    } catch (error) {
      logger.error('Error updating role', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_ROLE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const role = await this.roleRepository.delete(id);
      if (!role) {
        throw new AppError('ROLE_NOT_FOUND', 'Role not found', 404);
      }

      res.status(200).json(
        createSuccessResponse({}, 'Role deleted successfully')
      );
    } catch (error) {
      logger.error('Error deleting role', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_ROLE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async grantPermissionToRole(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const { permissionCode } = req.body;

      await this.rbacService.grantPermissionToRole(roleId, permissionCode);

      const role = await this.roleRepository.findById(roleId);
      res.status(200).json(
        createSuccessResponse({ role }, 'Permission granted successfully')
      );
    } catch (error) {
      logger.error('Error granting permission', error);
      const appError = error instanceof AppError ? error : new AppError('GRANT_PERMISSION_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async revokePermissionFromRole(req: Request, res: Response): Promise<void> {
    try {
      const { roleId } = req.params;
      const { permissionCode } = req.body;

      await this.rbacService.revokePermissionFromRole(roleId, permissionCode);

      const role = await this.roleRepository.findById(roleId);
      res.status(200).json(
        createSuccessResponse({ role }, 'Permission revoked successfully')
      );
    } catch (error) {
      logger.error('Error revoking permission', error);
      const appError = error instanceof AppError ? error : new AppError('REVOKE_PERMISSION_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getAllPermissions(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.permissionRepository.findAllPaginated(page, limit);

      res.status(200).json(
        createSuccessResponse(result, 'Permissions retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting all permissions', error);
      const appError = error instanceof AppError ? error : new AppError('GET_PERMISSIONS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getPermissionsByCategory(req: Request, res: Response): Promise<void> {
    try {
      const { category } = req.params;

      const permissions = await this.permissionRepository.findByCategory(category);

      res.status(200).json(
        createSuccessResponse({ permissions }, 'Permissions retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting permissions by category', error);
      const appError = error instanceof AppError ? error : new AppError('GET_PERMISSIONS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async checkPermission(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;
      const { permissionCode } = req.body;

      if (!userId) {
        throw new AppError('MISSING_USER', 'User not authenticated', 401);
      }

      const hasPermission = await this.rbacService.hasPermission(userId, permissionCode);

      res.status(200).json(
        createSuccessResponse({ hasPermission }, 'Permission check completed')
      );
    } catch (error) {
      logger.error('Error checking permission', error);
      const appError = error instanceof AppError ? error : new AppError('CHECK_PERMISSION_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async checkMultiplePermissions(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;
      const { permissionCodes, requireAll } = req.body;

      if (!userId) {
        throw new AppError('MISSING_USER', 'User not authenticated', 401);
      }

      let hasPermissions: boolean;
      if (requireAll) {
        hasPermissions = await this.rbacService.hasAllPermissions(userId, permissionCodes);
      } else {
        hasPermissions = await this.rbacService.hasAnyPermission(userId, permissionCodes);
      }

      res.status(200).json(
        createSuccessResponse({ hasPermissions }, 'Permission check completed')
      );
    } catch (error) {
      logger.error('Error checking multiple permissions', error);
      const appError = error instanceof AppError ? error : new AppError('CHECK_PERMISSION_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getUserPermissions(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('MISSING_USER', 'User not authenticated', 401);
      }

      const user = await (new (require('../database/repositories/UserRepository.js').default as any)()).findById(userId);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      const permissions = await this.rbacService.getRolePermissions(user.role);

      res.status(200).json(
        createSuccessResponse({ permissions, role: user.role }, 'User permissions retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting user permissions', error);
      const appError = error instanceof AppError ? error : new AppError('GET_USER_PERMISSIONS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async assignRoleToUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { roleCode } = req.body;

      await this.rbacService.assignRoleToUser(userId, roleCode);

      res.status(200).json(
        createSuccessResponse({}, 'Role assigned successfully')
      );
    } catch (error) {
      logger.error('Error assigning role', error);
      const appError = error instanceof AppError ? error : new AppError('ASSIGN_ROLE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async initializeDefaults(req: Request, res: Response): Promise<void> {
    try {
      await this.rbacService.initializeDefaultPermissions();
      await this.rbacService.initializeDefaultRoles();

      res.status(200).json(
        createSuccessResponse({}, 'Default roles and permissions initialized')
      );
    } catch (error) {
      logger.error('Error initializing defaults', error);
      const appError = error instanceof AppError ? error : new AppError('INIT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default RbacController;

import type { Request, Response } from 'express';
import UserService from '../services/user.service.js';
import RbacService from '../services/rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('UserController');

export class UserController {
  private userService: UserService;
  private rbacService: RbacService;

  constructor() {
    this.userService = new UserService();
    this.rbacService = new RbacService();
  }

  async createUser(req: Request, res: Response): Promise<void> {
    try {
      const { email, phone, password, firstName, lastName, role, tenantId } = req.body;

      const user = await this.userService.createUser({
        email,
        phone,
        password,
        firstName,
        lastName,
        role,
        tenantId,
      });

      res.status(201).json(
        createSuccessResponse({ user }, 'User created successfully')
      );
    } catch (error) {
      logger.error('Error creating user', error);
      const appError = error instanceof AppError ? error : new AppError('CREATE_USER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const requesterId = (req as any).user?.userId;

      const user = await this.userService.getUserById(id);

      const canAccess = await this.rbacService.canManageUser(requesterId, id);
      if (!canAccess && requesterId !== id) {
        throw new AppError('FORBIDDEN', 'Cannot access this user', 403);
      }

      res.status(200).json(
        createSuccessResponse({ user }, 'User retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting user', error);
      const appError = error instanceof AppError ? error : new AppError('GET_USER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getUserByUUID(req: Request, res: Response): Promise<void> {
    try {
      const { uuid } = req.params;

      const user = await this.userService.getUserByUUID(uuid);

      res.status(200).json(
        createSuccessResponse({ user }, 'User retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting user by UUID', error);
      const appError = error instanceof AppError ? error : new AppError('GET_USER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listUsers(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const role = req.query.role as string;
      const status = req.query.status as string;

      let result;

      if (search) {
        result = await this.userService.searchUsers(search, page, limit);
      } else if (role) {
        result = await this.userService.getUsersByRole(role, page, limit);
      } else if (status) {
        result = await this.userService.getUsersByStatus(status, page, limit);
      } else {
        result = await this.userService.listUsers(page, limit);
      }

      res.status(200).json(
        createSuccessResponse(result, 'Users retrieved successfully')
      );
    } catch (error) {
      logger.error('Error listing users', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_USERS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { email, phone, firstName, lastName, status } = req.body;

      const user = await this.userService.updateUser(id, {
        email,
        phone,
        firstName,
        lastName,
        status,
      });

      res.status(200).json(
        createSuccessResponse({ user }, 'User updated successfully')
      );
    } catch (error) {
      logger.error('Error updating user', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_USER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const profileData = req.body;

      const user = await this.userService.updateUserProfile(id, profileData);

      res.status(200).json(
        createSuccessResponse({ user }, 'Profile updated successfully')
      );
    } catch (error) {
      logger.error('Error updating profile', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_PROFILE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const user = await this.userService.updateUserStatus(id, status);

      res.status(200).json(
        createSuccessResponse({ user }, 'Status updated successfully')
      );
    } catch (error) {
      logger.error('Error updating status', error);
      const appError = error instanceof AppError ? error : new AppError('UPDATE_STATUS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await this.userService.softDeleteUser(id);

      res.status(200).json(
        createSuccessResponse({}, 'User deleted successfully')
      );
    } catch (error) {
      logger.error('Error deleting user', error);
      const appError = error instanceof AppError ? error : new AppError('DELETE_USER_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async assignRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { roleCode } = req.body;

      await this.userService.assignRoleToUser(id, roleCode);

      res.status(200).json(
        createSuccessResponse({}, 'Role assigned successfully')
      );
    } catch (error) {
      logger.error('Error assigning role', error);
      const appError = error instanceof AppError ? error : new AppError('ASSIGN_ROLE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async bulkActivate(req: Request, res: Response): Promise<void> {
    try {
      const { userIds } = req.body;

      if (!Array.isArray(userIds) || userIds.length === 0) {
        throw new AppError('INVALID_INPUT', 'userIds must be a non-empty array', 400);
      }

      await this.userService.bulkActivateUsers(userIds);

      res.status(200).json(
        createSuccessResponse({}, `${userIds.length} users activated`)
      );
    } catch (error) {
      logger.error('Error bulk activating users', error);
      const appError = error instanceof AppError ? error : new AppError('BULK_ACTIVATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async bulkDeactivate(req: Request, res: Response): Promise<void> {
    try {
      const { userIds } = req.body;

      if (!Array.isArray(userIds) || userIds.length === 0) {
        throw new AppError('INVALID_INPUT', 'userIds must be a non-empty array', 400);
      }

      await this.userService.bulkDeactivateUsers(userIds);

      res.status(200).json(
        createSuccessResponse({}, `${userIds.length} users deactivated`)
      );
    } catch (error) {
      logger.error('Error bulk deactivating users', error);
      const appError = error instanceof AppError ? error : new AppError('BULK_DEACTIVATE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async bulkDelete(req: Request, res: Response): Promise<void> {
    try {
      const { userIds } = req.body;

      if (!Array.isArray(userIds) || userIds.length === 0) {
        throw new AppError('INVALID_INPUT', 'userIds must be a non-empty array', 400);
      }

      await this.userService.bulkDeleteUsers(userIds);

      res.status(200).json(
        createSuccessResponse({}, `${userIds.length} users deleted`)
      );
    } catch (error) {
      logger.error('Error bulk deleting users', error);
      const appError = error instanceof AppError ? error : new AppError('BULK_DELETE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const statistics = await this.userService.getUserStatistics();

      res.status(200).json(
        createSuccessResponse({ statistics }, 'Statistics retrieved successfully')
      );
    } catch (error) {
      logger.error('Error getting statistics', error);
      const appError = error instanceof AppError ? error : new AppError('STATS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async exportUsers(req: Request, res: Response): Promise<void> {
    try {
      const data = await this.userService.exportUsers();

      res.status(200).json(
        createSuccessResponse({ users: data, count: data.length }, 'Users exported successfully')
      );
    } catch (error) {
      logger.error('Error exporting users', error);
      const appError = error instanceof AppError ? error : new AppError('EXPORT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default UserController;

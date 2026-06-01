import { v4 as uuidv4 } from 'uuid';
import UserRepository from '../database/repositories/UserRepository.js';
import RbacService from './rbac.service.js';
import { createLogger } from '../utils/logger.js';
import { EncryptionService } from '../utils/encryption.js';
import { AppError } from '@repo/types';
import type { IUser } from '../database/models/User.model.js';

const logger = createLogger('UserService');

export interface CreateUserInput {
  email: string;
  phone: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
  tenantId?: string;
}

export interface UpdateUserInput {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  status?: string;
}

export interface UpdateProfileInput {
  avatar?: string;
  bio?: string;
  dateOfBirth?: Date;
  gender?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  panCard?: string;
  aadhaar?: string;
}

export class UserService {
  private userRepository: UserRepository;
  private rbacService: RbacService;

  constructor() {
    this.userRepository = new UserRepository();
    this.rbacService = new RbacService();
  }

  async createUser(input: CreateUserInput): Promise<IUser> {
    try {
      const existingEmail = await this.userRepository.findByEmail(input.email);
      if (existingEmail) {
        throw new AppError('EMAIL_EXISTS', 'Email already exists', 409);
      }

      const existingPhone = await this.userRepository.findByPhone(input.phone);
      if (existingPhone) {
        throw new AppError('PHONE_EXISTS', 'Phone already exists', 409);
      }

      const user = await this.userRepository.create({
        uuid: uuidv4(),
        email: input.email.toLowerCase(),
        phone: input.phone,
        password: input.password,
        firstName: input.firstName,
        lastName: input.lastName,
        role: input.role as any,
        tenantId: input.tenantId,
        status: 'ACTIVE',
      });

      logger.info(`User created: ${user.email}`);
      return user;
    } catch (error) {
      logger.error('Error creating user', error);
      throw error;
    }
  }

  async getUserById(id: string): Promise<IUser> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }
      return user;
    } catch (error) {
      logger.error('Error getting user by ID', error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<IUser> {
    try {
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }
      return user;
    } catch (error) {
      logger.error('Error getting user by email', error);
      throw error;
    }
  }

  async getUserByUUID(uuid: string): Promise<IUser> {
    try {
      const user = await this.userRepository.findByUUID(uuid);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }
      return user;
    } catch (error) {
      logger.error('Error getting user by UUID', error);
      throw error;
    }
  }

  async listUsers(
    page: number = 1,
    limit: number = 10,
    filters: Record<string, any> = {},
    sort: Record<string, any> = {}
  ): Promise<{ users: IUser[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const { users, total } = await this.userRepository.findAll(filters, page, limit);

      return {
        users,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error listing users', error);
      throw error;
    }
  }

  async searchUsers(
    query: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ users: IUser[]; total: number; page: number; limit: number }> {
    try {
      const { users, total } = await this.userRepository.search(query, page, limit);

      return {
        users,
        total,
        page,
        limit,
      };
    } catch (error) {
      logger.error('Error searching users', error);
      throw error;
    }
  }

  async filterUsers(
    filters: Record<string, any>,
    page: number = 1,
    limit: number = 10
  ): Promise<{ users: IUser[]; total: number }> {
    try {
      return await this.userRepository.findAll(filters, page, limit);
    } catch (error) {
      logger.error('Error filtering users', error);
      throw error;
    }
  }

  async getUsersByRole(role: string, page: number = 1, limit: number = 10): Promise<{ users: IUser[]; total: number }> {
    try {
      return await this.userRepository.findByRole(role as any, page, limit);
    } catch (error) {
      logger.error('Error getting users by role', error);
      throw error;
    }
  }

  async getUsersByStatus(status: string, page: number = 1, limit: number = 10): Promise<{ users: IUser[]; total: number }> {
    try {
      return await this.userRepository.findByStatus(status as any, page, limit);
    } catch (error) {
      logger.error('Error getting users by status', error);
      throw error;
    }
  }

  async getUsersByTenant(
    tenantId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ users: IUser[]; total: number }> {
    try {
      return await this.userRepository.findByTenantId(tenantId, page, limit);
    } catch (error) {
      logger.error('Error getting users by tenant', error);
      throw error;
    }
  }

  async updateUser(id: string, input: UpdateUserInput): Promise<IUser> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      if (input.email && input.email !== user.email) {
        const existing = await this.userRepository.findByEmail(input.email);
        if (existing) {
          throw new AppError('EMAIL_EXISTS', 'Email already exists', 409);
        }
      }

      if (input.phone && input.phone !== user.phone) {
        const existing = await this.userRepository.findByPhone(input.phone);
        if (existing) {
          throw new AppError('PHONE_EXISTS', 'Phone already exists', 409);
        }
      }

      const updated = await this.userRepository.update(id, {
        email: input.email?.toLowerCase(),
        phone: input.phone,
        firstName: input.firstName,
        lastName: input.lastName,
        status: input.status as any,
      });

      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update user', 500);
      }

      logger.info(`User updated: ${id}`);
      return updated;
    } catch (error) {
      logger.error('Error updating user', error);
      throw error;
    }
  }

  async updateUserProfile(id: string, input: UpdateProfileInput): Promise<IUser> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      const profile = {
        ...user.profile,
        ...input,
      };

      const updated = await this.userRepository.update(id, { profile });

      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update profile', 500);
      }

      logger.info(`User profile updated: ${id}`);
      return updated;
    } catch (error) {
      logger.error('Error updating user profile', error);
      throw error;
    }
  }

  async updateUserStatus(id: string, status: string): Promise<IUser> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      const updated = await this.userRepository.update(id, { status: status as any });

      if (!updated) {
        throw new AppError('UPDATE_FAILED', 'Failed to update status', 500);
      }

      logger.info(`User status updated: ${id} -> ${status}`);
      return updated;
    } catch (error) {
      logger.error('Error updating user status', error);
      throw error;
    }
  }

  async softDeleteUser(id: string): Promise<void> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      await this.userRepository.softDelete(id);
      logger.info(`User soft deleted: ${id}`);
    } catch (error) {
      logger.error('Error deleting user', error);
      throw error;
    }
  }

  async hardDeleteUser(id: string): Promise<void> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      await this.userRepository.delete(id);
      logger.info(`User hard deleted: ${id}`);
    } catch (error) {
      logger.error('Error hard deleting user', error);
      throw error;
    }
  }

  async assignRoleToUser(userId: string, roleCode: string): Promise<void> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      await this.rbacService.assignRoleToUser(userId, roleCode);
      logger.info(`Role ${roleCode} assigned to user ${userId}`);
    } catch (error) {
      logger.error('Error assigning role', error);
      throw error;
    }
  }

  async bulkActivateUsers(userIds: string[]): Promise<void> {
    try {
      await this.userRepository.bulkUpdate(userIds, { status: 'ACTIVE' as any });
      logger.info(`${userIds.length} users activated`);
    } catch (error) {
      logger.error('Error bulk activating users', error);
      throw error;
    }
  }

  async bulkDeactivateUsers(userIds: string[]): Promise<void> {
    try {
      await this.userRepository.bulkUpdate(userIds, { status: 'INACTIVE' as any });
      logger.info(`${userIds.length} users deactivated`);
    } catch (error) {
      logger.error('Error bulk deactivating users', error);
      throw error;
    }
  }

  async bulkDeleteUsers(userIds: string[]): Promise<void> {
    try {
      await this.userRepository.bulkDelete(userIds);
      logger.info(`${userIds.length} users deleted`);
    } catch (error) {
      logger.error('Error bulk deleting users', error);
      throw error;
    }
  }

  async getUserStatistics(): Promise<{
    total: number;
    active: number;
    inactive: number;
    suspended: number;
    byRole: Record<string, number>;
  }> {
    try {
      const total = await this.userRepository.count();
      const active = await this.userRepository.count({ status: 'ACTIVE' });
      const inactive = await this.userRepository.count({ status: 'INACTIVE' });
      const suspended = await this.userRepository.count({ status: 'SUSPENDED' });

      return {
        total,
        active,
        inactive,
        suspended,
        byRole: {},
      };
    } catch (error) {
      logger.error('Error getting user statistics', error);
      throw error;
    }
  }

  async exportUsers(): Promise<any[]> {
    try {
      const { users } = await this.userRepository.findAll({}, 1, 10000);

      return users.map(user => ({
        uuid: user.uuid,
        email: EncryptionService.maskEmail(user.email),
        phone: EncryptionService.maskPhone(user.phone),
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt,
      }));
    } catch (error) {
      logger.error('Error exporting users', error);
      throw error;
    }
  }

  async canUserAccess(requesterId: string, targetUserId: string): Promise<boolean> {
    try {
      return await this.rbacService.canManageUser(requesterId, targetUserId);
    } catch (error) {
      logger.error('Error checking user access', error);
      return false;
    }
  }
}

export default UserService;

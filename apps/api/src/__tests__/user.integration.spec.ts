import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import UserService from '../services/user.service.js';
import UserRepository from '../database/repositories/UserRepository.js';
import RbacService from '../services/rbac.service.js';

describe('User Integration Tests', () => {
  let userService: UserService;
  let userRepository: UserRepository;
  let rbacService: RbacService;

  beforeEach(() => {
    userService = new UserService();
    userRepository = new UserRepository();
    rbacService = new RbacService();
  });

  afterEach(() => {
    // Cleanup
  });

  describe('User CRUD Operations', () => {
    it('should create and retrieve user', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      const created = await userService.createUser(userData);
      expect(created.email).toBe(userData.email);

      const retrieved = await userService.getUserById(created._id.toString());
      expect(retrieved._id.toString()).toBe(created._id.toString());
    });

    it('should update user profile', async () => {
      const userData = {
        email: 'profile@example.com',
        phone: '9999999998',
        password: 'Test@1234',
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      const user = await userService.createUser(userData);

      const updated = await userService.updateUserProfile(user._id.toString(), {
        bio: 'Updated bio',
        city: 'Delhi',
      });

      expect(updated.profile?.bio).toBe('Updated bio');
      expect(updated.profile?.city).toBe('Delhi');
    });

    it('should update user status', async () => {
      const userData = {
        email: 'status@example.com',
        phone: '9999999997',
        password: 'Test@1234',
        firstName: 'Bob',
        lastName: 'Smith',
        role: 'CLIENT',
      };

      const user = await userService.createUser(userData);

      const updated = await userService.updateUserStatus(user._id.toString(), 'INACTIVE');

      expect(updated.status).toBe('INACTIVE');
    });

    it('should soft delete user', async () => {
      const userData = {
        email: 'delete@example.com',
        phone: '9999999996',
        password: 'Test@1234',
        firstName: 'Alice',
        lastName: 'Johnson',
        role: 'CLIENT',
      };

      const user = await userService.createUser(userData);
      await userService.softDeleteUser(user._id.toString());

      // Verify soft delete by checking deletedAt flag
      const deleted = await userRepository.findById(user._id.toString());
      expect(deleted?.deletedAt).toBeDefined();
    });
  });

  describe('User Listing and Search', () => {
    it('should list users with pagination', async () => {
      const result = await userService.listUsers(1, 10);

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBeGreaterThanOrEqual(0);
    });

    it('should search users', async () => {
      const userData = {
        email: 'search@example.com',
        phone: '9999999995',
        password: 'Test@1234',
        firstName: 'Search',
        lastName: 'User',
        role: 'CLIENT',
      };

      const user = await userService.createUser(userData);

      const result = await userService.searchUsers('search@example.com', 1, 10);

      expect(result.total).toBeGreaterThan(0);
    });

    it('should filter users by role', async () => {
      const result = await userService.getUsersByRole('CLIENT', 1, 10);

      expect(result.users.every(u => u.role === 'CLIENT')).toBe(true);
    });

    it('should filter users by status', async () => {
      const result = await userService.getUsersByStatus('ACTIVE', 1, 10);

      expect(result.users.every(u => u.status === 'ACTIVE')).toBe(true);
    });
  });

  describe('User Role Management', () => {
    it('should assign role to user', async () => {
      const userData = {
        email: 'role@example.com',
        phone: '9999999994',
        password: 'Test@1234',
        firstName: 'Role',
        lastName: 'User',
        role: 'CLIENT',
      };

      const user = await userService.createUser(userData);
      await userService.assignRoleToUser(user._id.toString(), 'ADMIN');

      const updated = await userService.getUserById(user._id.toString());
      expect(updated.role).toBe('ADMIN');
    });
  });

  describe('Bulk Operations', () => {
    it('should bulk activate users', async () => {
      const userIds = [];

      // Create test users
      for (let i = 0; i < 3; i++) {
        const userData = {
          email: `bulk-active-${i}@example.com`,
          phone: `999999998${i}`,
          password: 'Test@1234',
          firstName: `User${i}`,
          lastName: 'Bulk',
          role: 'CLIENT' as const,
        };

        const user = await userService.createUser(userData);
        userIds.push(user._id.toString());
      }

      await userService.bulkActivateUsers(userIds);

      for (const id of userIds) {
        const user = await userService.getUserById(id);
        expect(user.status).toBe('ACTIVE');
      }
    });

    it('should bulk deactivate users', async () => {
      const userIds = [];

      for (let i = 0; i < 2; i++) {
        const userData = {
          email: `bulk-deactive-${i}@example.com`,
          phone: `999999997${i}`,
          password: 'Test@1234',
          firstName: `User${i}`,
          lastName: 'Bulk',
          role: 'CLIENT' as const,
        };

        const user = await userService.createUser(userData);
        userIds.push(user._id.toString());
      }

      await userService.bulkDeactivateUsers(userIds);

      for (const id of userIds) {
        const user = await userService.getUserById(id);
        expect(user.status).toBe('INACTIVE');
      }
    });

    it('should bulk delete users', async () => {
      const userIds = [];

      for (let i = 0; i < 2; i++) {
        const userData = {
          email: `bulk-delete-${i}@example.com`,
          phone: `999999996${i}`,
          password: 'Test@1234',
          firstName: `User${i}`,
          lastName: 'Bulk',
          role: 'CLIENT' as const,
        };

        const user = await userService.createUser(userData);
        userIds.push(user._id.toString());
      }

      await userService.bulkDeleteUsers(userIds);

      for (const id of userIds) {
        const user = await userService.getUserById(id);
        expect(user.deletedAt).toBeDefined();
      }
    });
  });

  describe('User Statistics', () => {
    it('should get user statistics', async () => {
      const stats = await userService.getUserStatistics();

      expect(stats.total).toBeGreaterThanOrEqual(0);
      expect(stats.active).toBeGreaterThanOrEqual(0);
      expect(stats.inactive).toBeGreaterThanOrEqual(0);
      expect(stats.suspended).toBeGreaterThanOrEqual(0);
    });
  });

  describe('User Export', () => {
    it('should export users', async () => {
      const exported = await userService.exportUsers();

      expect(Array.isArray(exported)).toBe(true);
      if (exported.length > 0) {
        const user = exported[0];
        expect(user).toHaveProperty('uuid');
        expect(user).toHaveProperty('email');
        expect(user).toHaveProperty('firstName');
        expect(user).toHaveProperty('role');
      }
    });
  });

  describe('User Access Control', () => {
    it('should verify tenant access', async () => {
      const userData = {
        email: 'tenant@example.com',
        phone: '9999999993',
        password: 'Test@1234',
        firstName: 'Tenant',
        lastName: 'User',
        role: 'CLIENT',
        tenantId: 'tenant-123',
      };

      const user = await userService.createUser(userData);

      const canAccess = await rbacService.canAccessTenant(
        user._id.toString(),
        'tenant-123'
      );

      expect(canAccess).toBe(true);
    });
  });
});

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import UserService from '../../services/user.service.js';
import UserRepository from '../../database/repositories/UserRepository.js';
import RbacService from '../../services/rbac.service.js';

vi.mock('../../database/repositories/UserRepository.js');
vi.mock('../../services/rbac.service.js');

describe('UserService', () => {
  let userService: UserService;
  let userRepository: any;
  let rbacService: any;

  beforeEach(() => {
    userService = new UserService();
    userRepository = new UserRepository();
    rbacService = new RbacService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      const mockUser = { _id: 'user123', ...userData };
      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(userRepository, 'findByPhone').mockResolvedValue(null);
      vi.spyOn(userRepository, 'create').mockResolvedValue(mockUser);

      const result = await userService.createUser(userData);

      expect(result.email).toBe(userData.email);
      expect(result.phone).toBe(userData.phone);
    });

    it('should throw error if email exists', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue({} as any);

      await expect(userService.createUser(userData)).rejects.toThrow();
    });

    it('should throw error if phone exists', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'John',
        lastName: 'Doe',
        role: 'CLIENT',
      };

      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(userRepository, 'findByPhone').mockResolvedValue({} as any);

      await expect(userService.createUser(userData)).rejects.toThrow();
    });
  });

  describe('getUserById', () => {
    it('should get user by ID', async () => {
      const mockUser = { _id: 'user123', email: 'test@example.com' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);

      const result = await userService.getUserById('user123');

      expect(result.email).toBe('test@example.com');
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      await expect(userService.getUserById('user123')).rejects.toThrow();
    });
  });

  describe('getUserByEmail', () => {
    it('should get user by email', async () => {
      const mockUser = { _id: 'user123', email: 'test@example.com' };
      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(mockUser);

      const result = await userService.getUserByEmail('test@example.com');

      expect(result._id).toBe('user123');
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);

      await expect(userService.getUserByEmail('test@example.com')).rejects.toThrow();
    });
  });

  describe('listUsers', () => {
    it('should list users with pagination', async () => {
      const mockUsers = [
        { _id: 'user1', email: 'user1@example.com' },
        { _id: 'user2', email: 'user2@example.com' },
      ];
      vi.spyOn(userRepository, 'findAll').mockResolvedValue({
        users: mockUsers,
        total: 2,
      });

      const result = await userService.listUsers(1, 10);

      expect(result.users).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.totalPages).toBe(1);
    });
  });

  describe('searchUsers', () => {
    it('should search users', async () => {
      const mockUsers = [{ _id: 'user1', email: 'test@example.com' }];
      vi.spyOn(userRepository, 'search').mockResolvedValue({
        users: mockUsers,
        total: 1,
      });

      const result = await userService.searchUsers('test', 1, 10);

      expect(result.users).toHaveLength(1);
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const mockUser = { _id: 'user123', email: 'test@example.com', firstName: 'John' };
      const updated = { ...mockUser, firstName: 'Jane' };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(userRepository, 'findByPhone').mockResolvedValue(null);
      vi.spyOn(userRepository, 'update').mockResolvedValue(updated);

      const result = await userService.updateUser('user123', { firstName: 'Jane' });

      expect(result.firstName).toBe('Jane');
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      await expect(
        userService.updateUser('user123', { firstName: 'Jane' })
      ).rejects.toThrow();
    });
  });

  describe('updateUserProfile', () => {
    it('should update user profile', async () => {
      const mockUser = {
        _id: 'user123',
        profile: { bio: 'Old bio' },
      };
      const updated = {
        ...mockUser,
        profile: { bio: 'New bio', city: 'Delhi' },
      };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(userRepository, 'update').mockResolvedValue(updated);

      const result = await userService.updateUserProfile('user123', { bio: 'New bio', city: 'Delhi' });

      expect(result.profile?.bio).toBe('New bio');
    });
  });

  describe('updateUserStatus', () => {
    it('should update user status', async () => {
      const mockUser = { _id: 'user123', status: 'ACTIVE' };
      const updated = { ...mockUser, status: 'INACTIVE' };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(userRepository, 'update').mockResolvedValue(updated);

      const result = await userService.updateUserStatus('user123', 'INACTIVE');

      expect(result.status).toBe('INACTIVE');
    });
  });

  describe('softDeleteUser', () => {
    it('should soft delete user', async () => {
      const mockUser = { _id: 'user123' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(userRepository, 'softDelete').mockResolvedValue(undefined);

      await expect(userService.softDeleteUser('user123')).resolves.toBeUndefined();
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      await expect(userService.softDeleteUser('user123')).rejects.toThrow();
    });
  });

  describe('assignRoleToUser', () => {
    it('should assign role to user', async () => {
      const mockUser = { _id: 'user123' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser);
      vi.spyOn(rbacService, 'assignRoleToUser').mockResolvedValue(undefined);

      await expect(userService.assignRoleToUser('user123', 'ADMIN')).resolves.toBeUndefined();
    });
  });

  describe('bulkActivateUsers', () => {
    it('should activate multiple users', async () => {
      vi.spyOn(userRepository, 'bulkUpdate').mockResolvedValue({});

      await expect(userService.bulkActivateUsers(['user1', 'user2'])).resolves.toBeUndefined();
    });
  });

  describe('bulkDeactivateUsers', () => {
    it('should deactivate multiple users', async () => {
      vi.spyOn(userRepository, 'bulkUpdate').mockResolvedValue({});

      await expect(userService.bulkDeactivateUsers(['user1', 'user2'])).resolves.toBeUndefined();
    });
  });

  describe('bulkDeleteUsers', () => {
    it('should delete multiple users', async () => {
      vi.spyOn(userRepository, 'bulkDelete').mockResolvedValue({});

      await expect(userService.bulkDeleteUsers(['user1', 'user2'])).resolves.toBeUndefined();
    });
  });

  describe('getUserStatistics', () => {
    it('should get user statistics', async () => {
      vi.spyOn(userRepository, 'count')
        .mockResolvedValueOnce(100)
        .mockResolvedValueOnce(80)
        .mockResolvedValueOnce(15)
        .mockResolvedValueOnce(5);

      const result = await userService.getUserStatistics();

      expect(result.total).toBe(100);
      expect(result.active).toBe(80);
      expect(result.inactive).toBe(15);
      expect(result.suspended).toBe(5);
    });
  });

  describe('exportUsers', () => {
    it('should export users', async () => {
      const mockUsers = [{ _id: 'user1', email: 'test@example.com', phone: '9999999999' }];
      vi.spyOn(userRepository, 'findAll').mockResolvedValue({
        users: mockUsers as any,
        total: 1,
      });

      const result = await userService.exportUsers();

      expect(result).toHaveLength(1);
    });
  });
});

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import RbacService from '../../services/rbac.service.js';
import UserRepository from '../../database/repositories/UserRepository.js';
import RoleRepository from '../../database/repositories/RoleRepository.js';
import PermissionRepository from '../../database/repositories/PermissionRepository.js';

vi.mock('../../database/repositories/UserRepository.js');
vi.mock('../../database/repositories/RoleRepository.js');
vi.mock('../../database/repositories/PermissionRepository.js');

describe('RbacService', () => {
  let rbacService: RbacService;
  let userRepository: any;
  let roleRepository: any;
  let permissionRepository: any;

  beforeEach(() => {
    rbacService = new RbacService();
    userRepository = new UserRepository();
    roleRepository = new RoleRepository();
    permissionRepository = new PermissionRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('canAccessTenant', () => {
    it('should return true for SUPER_ADMIN', async () => {
      const mockUser = { role: 'SUPER_ADMIN', tenantId: 'tenant-1' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessTenant('user123', 'tenant-2');

      expect(result).toBe(true);
    });

    it('should return true for user with matching tenant', async () => {
      const mockUser = { role: 'CLIENT', tenantId: 'tenant-1' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessTenant('user123', 'tenant-1');

      expect(result).toBe(true);
    });

    it('should return false for user with different tenant', async () => {
      const mockUser = { role: 'CLIENT', tenantId: 'tenant-1' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessTenant('user123', 'tenant-2');

      expect(result).toBe(false);
    });

    it('should return false if user not found', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValue(null);

      const result = await rbacService.canAccessTenant('user123', 'tenant-1');

      expect(result).toBe(false);
    });
  });

  describe('canAccessResource', () => {
    it('should return true for SUPER_ADMIN', async () => {
      const mockUser = { role: 'SUPER_ADMIN' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessResource('user123', 'USER', 'CREATE');

      expect(result).toBe(true);
    });

    it('should return true if user has permission', async () => {
      const mockUser = { role: 'ADMIN' };
      const mockRole = { permissions: ['USER_CREATE', 'USER_UPDATE'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.canAccessResource('user123', 'USER', 'CREATE');

      expect(result).toBe(true);
    });

    it('should return false if user lacks permission', async () => {
      const mockUser = { role: 'CLIENT' };
      const mockRole = { permissions: ['TRADING_CREATE'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.canAccessResource('user123', 'USER', 'CREATE');

      expect(result).toBe(false);
    });
  });

  describe('hasPermission', () => {
    it('should return true for SUPER_ADMIN', async () => {
      const mockUser = { role: 'SUPER_ADMIN' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.hasPermission('user123', 'USER_CREATE');

      expect(result).toBe(true);
    });

    it('should return true if user has permission', async () => {
      const mockUser = { role: 'ADMIN' };
      const mockRole = { permissions: ['USER_CREATE', 'USER_UPDATE'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.hasPermission('user123', 'USER_CREATE');

      expect(result).toBe(true);
    });

    it('should return false if permission not found', async () => {
      const mockUser = { role: 'CLIENT' };
      const mockRole = { permissions: ['TRADING_VIEW'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.hasPermission('user123', 'USER_CREATE');

      expect(result).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    it('should return true if user has at least one permission', async () => {
      const mockUser = { role: 'ADMIN' };
      const mockRole = { permissions: ['USER_CREATE', 'USER_VIEW'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.hasAnyPermission('user123', ['TRADING_CREATE', 'USER_CREATE']);

      expect(result).toBe(true);
    });

    it('should return false if user has no permissions', async () => {
      const mockUser = { role: 'CLIENT' };
      const mockRole = { permissions: ['TRADING_VIEW'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.hasAnyPermission('user123', ['USER_CREATE', 'USER_DELETE']);

      expect(result).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    it('should return true if user has all permissions', async () => {
      const mockUser = { role: 'ADMIN' };
      const mockRole = { permissions: ['USER_CREATE', 'USER_UPDATE', 'USER_DELETE'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.hasAllPermissions('user123', ['USER_CREATE', 'USER_UPDATE']);

      expect(result).toBe(true);
    });

    it('should return false if user lacks any permission', async () => {
      const mockUser = { role: 'CLIENT' };
      const mockRole = { permissions: ['TRADING_VIEW'] };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(mockRole as any);

      const result = await rbacService.hasAllPermissions('user123', ['USER_CREATE', 'TRADING_VIEW']);

      expect(result).toBe(false);
    });
  });

  describe('canAccessProvider', () => {
    it('should return true for SUPER_ADMIN', async () => {
      const mockUser = { role: 'SUPER_ADMIN' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessProvider('user123', 'provider-1');

      expect(result).toBe(true);
    });

    it('should return true if provider owns the request', async () => {
      const mockUser = { role: 'SERVICE_PROVIDER', _id: { toString: () => 'user123' } };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessProvider('user123', 'user123');

      expect(result).toBe(true);
    });

    it('should return false if provider does not own the request', async () => {
      const mockUser = { role: 'SERVICE_PROVIDER', _id: { toString: () => 'user123' } };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessProvider('user123', 'provider-2');

      expect(result).toBe(false);
    });
  });

  describe('canAccessClient', () => {
    it('should return true for SUPER_ADMIN', async () => {
      const mockUser = { role: 'SUPER_ADMIN' };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessClient('user123', 'client-1');

      expect(result).toBe(true);
    });

    it('should return true if client owns the request', async () => {
      const mockUser = { role: 'CLIENT', _id: { toString: () => 'user123' } };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessClient('user123', 'user123');

      expect(result).toBe(true);
    });

    it('should return false if client does not own the request', async () => {
      const mockUser = { role: 'CLIENT', _id: { toString: () => 'user123' } };
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);

      const result = await rbacService.canAccessClient('user123', 'client-2');

      expect(result).toBe(false);
    });
  });

  describe('initializeDefaultRoles', () => {
    it('should create all default roles', async () => {
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue(null);
      vi.spyOn(roleRepository, 'create').mockResolvedValue({} as any);

      await expect(rbacService.initializeDefaultRoles()).resolves.toBeUndefined();
      expect(roleRepository.create).toHaveBeenCalledTimes(6);
    });

    it('should not create existing roles', async () => {
      vi.spyOn(roleRepository, 'findByCode').mockResolvedValue({} as any);
      vi.spyOn(roleRepository, 'create').mockResolvedValue({} as any);

      await expect(rbacService.initializeDefaultRoles()).resolves.toBeUndefined();
      expect(roleRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('initializeDefaultPermissions', () => {
    it('should create all default permissions', async () => {
      vi.spyOn(permissionRepository, 'findByCode').mockResolvedValue(null);
      vi.spyOn(permissionRepository, 'create').mockResolvedValue({} as any);

      await expect(rbacService.initializeDefaultPermissions()).resolves.toBeUndefined();
      expect(permissionRepository.create).toHaveBeenCalled();
    });

    it('should not create existing permissions', async () => {
      vi.spyOn(permissionRepository, 'findByCode').mockResolvedValue({} as any);
      vi.spyOn(permissionRepository, 'create').mockResolvedValue({} as any);

      await expect(rbacService.initializeDefaultPermissions()).resolves.toBeUndefined();
      expect(permissionRepository.create).not.toHaveBeenCalled();
    });
  });
});

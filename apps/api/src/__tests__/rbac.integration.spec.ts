import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import RbacService from '../services/rbac.service.js';
import UserRepository from '../database/repositories/UserRepository.js';
import RoleRepository from '../database/repositories/RoleRepository.js';
import PermissionRepository from '../database/repositories/PermissionRepository.js';

describe('RBAC Integration Tests', () => {
  let rbacService: RbacService;
  let userRepository: UserRepository;
  let roleRepository: RoleRepository;
  let permissionRepository: PermissionRepository;

  beforeEach(() => {
    rbacService = new RbacService();
    userRepository = new UserRepository();
    roleRepository = new RoleRepository();
    permissionRepository = new PermissionRepository();
  });

  afterEach(() => {
    // Cleanup
  });

  describe('Role-Permission Workflow', () => {
    it('should create role with permissions', async () => {
      const roleData = {
        code: 'TEST_ROLE',
        name: 'Test Role',
        permissions: ['USER_VIEW', 'USER_CREATE'],
      };

      const role = await roleRepository.create(roleData);
      expect(role.code).toBe('TEST_ROLE');
      expect(role.permissions).toContain('USER_VIEW');
    });

    it('should grant permission to role', async () => {
      const roleData = {
        code: 'TEST_ROLE_2',
        name: 'Test Role 2',
        permissions: [],
      };

      const role = await roleRepository.create(roleData);
      const updated = await roleRepository.addPermission(role._id.toString(), 'USER_CREATE');

      expect(updated?.permissions).toContain('USER_CREATE');
    });

    it('should check if role has permission', async () => {
      const roleData = {
        code: 'TEST_ROLE_3',
        name: 'Test Role 3',
        permissions: ['USER_VIEW'],
      };

      const role = await roleRepository.create(roleData);
      const hasPermission = await roleRepository.hasPermission(role._id.toString(), 'USER_VIEW');
      const lackPermission = await roleRepository.hasPermission(role._id.toString(), 'USER_CREATE');

      expect(hasPermission).toBe(true);
      expect(lackPermission).toBe(false);
    });
  });

  describe('User-Role-Permission Flow', () => {
    it('should assign role to user', async () => {
      const userData = {
        uuid: 'test-uuid',
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'Test',
        lastName: 'User',
        role: 'CLIENT' as any,
      };

      const user = await userRepository.create(userData);
      await rbacService.assignRoleToUser(user._id.toString(), 'ADMIN');

      const updatedUser = await userRepository.findById(user._id.toString());
      expect(updatedUser?.role).toBe('ADMIN');
    });

    it('should verify user permissions through role', async () => {
      const userData = {
        uuid: 'test-uuid-2',
        email: 'test2@example.com',
        phone: '9999999998',
        password: 'Test@1234',
        firstName: 'Test',
        lastName: 'User',
        role: 'ADMIN' as any,
      };

      const user = await userRepository.create(userData);
      const canAccess = await rbacService.canAccessResource(user._id.toString(), 'USER', 'CREATE');

      expect(canAccess).toBe(true);
    });
  });

  describe('Default Initialization', () => {
    it('should initialize default permissions', async () => {
      await rbacService.initializeDefaultPermissions();

      const userCreatePerm = await permissionRepository.findByCode('USER_CREATE');
      expect(userCreatePerm).toBeDefined();
      expect(userCreatePerm?.code).toBe('USER_CREATE');
    });

    it('should initialize default roles', async () => {
      await rbacService.initializeDefaultRoles();

      const adminRole = await roleRepository.findByCode('ADMIN');
      expect(adminRole).toBeDefined();
      expect(adminRole?.isSystemRole).toBe(true);
    });

    it('should have correct permissions in default roles', async () => {
      await rbacService.initializeDefaultRoles();

      const adminRole = await roleRepository.findByCode('ADMIN');
      expect(adminRole?.permissions).toContain('USER_CREATE');
      expect(adminRole?.permissions).toContain('USER_UPDATE');
    });
  });

  describe('Tenant Isolation', () => {
    it('should verify tenant access for non-admin users', async () => {
      const userData = {
        uuid: 'tenant-test-uuid',
        email: 'tenant@example.com',
        phone: '9999999997',
        password: 'Test@1234',
        firstName: 'Tenant',
        lastName: 'User',
        role: 'CLIENT' as any,
        tenantId: 'tenant-123',
      };

      const user = await userRepository.create(userData);
      const canAccess = await rbacService.canAccessTenant(user._id.toString(), 'tenant-123');
      const cantAccess = await rbacService.canAccessTenant(user._id.toString(), 'tenant-456');

      expect(canAccess).toBe(true);
      expect(cantAccess).toBe(false);
    });

    it('should allow admin access to any tenant', async () => {
      const userData = {
        uuid: 'admin-tenant-uuid',
        email: 'admin@example.com',
        phone: '9999999996',
        password: 'Test@1234',
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN' as any,
      };

      const user = await userRepository.create(userData);
      const canAccess1 = await rbacService.canAccessTenant(user._id.toString(), 'tenant-1');
      const canAccess2 = await rbacService.canAccessTenant(user._id.toString(), 'tenant-2');

      expect(canAccess1).toBe(true);
      expect(canAccess2).toBe(true);
    });
  });

  describe('Provider Access Control', () => {
    it('should allow provider to access own data', async () => {
      const userData = {
        uuid: 'provider-uuid',
        email: 'provider@example.com',
        phone: '9999999995',
        password: 'Test@1234',
        firstName: 'Provider',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as any,
      };

      const user = await userRepository.create(userData);
      const canAccess = await rbacService.canAccessProvider(
        user._id.toString(),
        user._id.toString()
      );

      expect(canAccess).toBe(true);
    });

    it('should deny provider access to other providers', async () => {
      const userData = {
        uuid: 'provider-uuid-2',
        email: 'provider2@example.com',
        phone: '9999999994',
        password: 'Test@1234',
        firstName: 'Provider2',
        lastName: 'User',
        role: 'SERVICE_PROVIDER' as any,
      };

      const user = await userRepository.create(userData);
      const canAccess = await rbacService.canAccessProvider(user._id.toString(), 'other-provider');

      expect(canAccess).toBe(false);
    });
  });

  describe('Client Access Control', () => {
    it('should allow client to access own data', async () => {
      const userData = {
        uuid: 'client-uuid',
        email: 'client@example.com',
        phone: '9999999993',
        password: 'Test@1234',
        firstName: 'Client',
        lastName: 'User',
        role: 'CLIENT' as any,
      };

      const user = await userRepository.create(userData);
      const canAccess = await rbacService.canAccessClient(
        user._id.toString(),
        user._id.toString()
      );

      expect(canAccess).toBe(true);
    });

    it('should deny client access to other clients', async () => {
      const userData = {
        uuid: 'client-uuid-2',
        email: 'client2@example.com',
        phone: '9999999992',
        password: 'Test@1234',
        firstName: 'Client2',
        lastName: 'User',
        role: 'CLIENT' as any,
      };

      const user = await userRepository.create(userData);
      const canAccess = await rbacService.canAccessClient(user._id.toString(), 'other-client');

      expect(canAccess).toBe(false);
    });
  });
});

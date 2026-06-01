import UserRepository from '../database/repositories/UserRepository.js';
import RoleRepository from '../database/repositories/RoleRepository.js';
import PermissionRepository from '../database/repositories/PermissionRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('RbacService');

export class RbacService {
  private userRepository: UserRepository;
  private roleRepository: RoleRepository;
  private permissionRepository: PermissionRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.roleRepository = new RoleRepository();
    this.permissionRepository = new PermissionRepository();
  }

  async canAccessTenant(userId: string, tenantId: string): Promise<boolean> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return false;
      }

      if (['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
        return true;
      }

      return user.tenantId === tenantId;
    } catch (error) {
      logger.error('Error checking tenant access', error);
      return false;
    }
  }

  async canAccessResource(userId: string, resource: string, action: string): Promise<boolean> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return false;
      }

      if (user.role === 'SUPER_ADMIN') {
        return true;
      }

      const role = await this.roleRepository.findByCode(user.role);
      if (!role) {
        return false;
      }

      const permissionCode = `${resource}_${action}`.toUpperCase();
      return role.permissions.includes(permissionCode);
    } catch (error) {
      logger.error('Error checking resource access', error);
      return false;
    }
  }

  async hasPermission(userId: string, permissionCode: string): Promise<boolean> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return false;
      }

      if (user.role === 'SUPER_ADMIN') {
        return true;
      }

      const role = await this.roleRepository.findByCode(user.role);
      if (!role) {
        return false;
      }

      return role.permissions.includes(permissionCode.toUpperCase());
    } catch (error) {
      logger.error('Error checking permission', error);
      return false;
    }
  }

  async hasAnyPermission(userId: string, permissionCodes: string[]): Promise<boolean> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return false;
      }

      if (user.role === 'SUPER_ADMIN') {
        return true;
      }

      const role = await this.roleRepository.findByCode(user.role);
      if (!role) {
        return false;
      }

      const upperCodes = permissionCodes.map(c => c.toUpperCase());
      return upperCodes.some(code => role.permissions.includes(code));
    } catch (error) {
      logger.error('Error checking any permission', error);
      return false;
    }
  }

  async hasAllPermissions(userId: string, permissionCodes: string[]): Promise<boolean> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return false;
      }

      if (user.role === 'SUPER_ADMIN') {
        return true;
      }

      const role = await this.roleRepository.findByCode(user.role);
      if (!role) {
        return false;
      }

      const upperCodes = permissionCodes.map(c => c.toUpperCase());
      return upperCodes.every(code => role.permissions.includes(code));
    } catch (error) {
      logger.error('Error checking all permissions', error);
      return false;
    }
  }

  async canManageUser(managerUserId: string, targetUserId: string): Promise<boolean> {
    try {
      const manager = await this.userRepository.findById(managerUserId);
      const target = await this.userRepository.findById(targetUserId);

      if (!manager || !target) {
        return false;
      }

      if (manager.role === 'SUPER_ADMIN') {
        return true;
      }

      if (manager.role === 'ADMIN') {
        return !['SUPER_ADMIN', 'ADMIN'].includes(target.role);
      }

      return managerUserId === targetUserId;
    } catch (error) {
      logger.error('Error checking user management access', error);
      return false;
    }
  }

  async canAccessProvider(userId: string, providerId: string): Promise<boolean> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return false;
      }

      if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
        return true;
      }

      if (user.role === 'SERVICE_PROVIDER') {
        return user._id?.toString() === providerId;
      }

      return false;
    } catch (error) {
      logger.error('Error checking provider access', error);
      return false;
    }
  }

  async canAccessClient(userId: string, clientId: string): Promise<boolean> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        return false;
      }

      if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
        return true;
      }

      if (user.role === 'CLIENT') {
        return user._id?.toString() === clientId;
      }

      return false;
    } catch (error) {
      logger.error('Error checking client access', error);
      return false;
    }
  }

  async getRolePermissions(roleCode: string): Promise<string[]> {
    try {
      const role = await this.roleRepository.findByCode(roleCode);
      return role?.permissions || [];
    } catch (error) {
      logger.error('Error getting role permissions', error);
      throw error;
    }
  }

  async assignRoleToUser(userId: string, roleCode: string): Promise<void> {
    try {
      const role = await this.roleRepository.findByCode(roleCode);
      if (!role) {
        throw new AppError('ROLE_NOT_FOUND', 'Role not found', 404);
      }

      await this.userRepository.update(userId, { role: roleCode as any });
      logger.info(`Role ${roleCode} assigned to user ${userId}`);
    } catch (error) {
      logger.error('Error assigning role', error);
      throw error;
    }
  }

  async grantPermissionToRole(roleId: string, permissionCode: string): Promise<void> {
    try {
      const permission = await this.permissionRepository.findByCode(permissionCode);
      if (!permission) {
        throw new AppError('PERMISSION_NOT_FOUND', 'Permission not found', 404);
      }

      await this.roleRepository.addPermission(roleId, permissionCode.toUpperCase());
      logger.info(`Permission ${permissionCode} granted to role ${roleId}`);
    } catch (error) {
      logger.error('Error granting permission', error);
      throw error;
    }
  }

  async revokePermissionFromRole(roleId: string, permissionCode: string): Promise<void> {
    try {
      await this.roleRepository.removePermission(roleId, permissionCode.toUpperCase());
      logger.info(`Permission ${permissionCode} revoked from role ${roleId}`);
    } catch (error) {
      logger.error('Error revoking permission', error);
      throw error;
    }
  }

  async grantMultiplePermissionsToRole(roleId: string, permissionCodes: string[]): Promise<void> {
    try {
      const permissions = await this.permissionRepository.findByCodes(permissionCodes);
      if (permissions.length !== permissionCodes.length) {
        throw new AppError('INVALID_PERMISSIONS', 'Some permissions not found', 400);
      }

      await this.roleRepository.addMultiplePermissions(
        roleId,
        permissionCodes.map(c => c.toUpperCase())
      );
      logger.info(`Multiple permissions granted to role ${roleId}`);
    } catch (error) {
      logger.error('Error granting multiple permissions', error);
      throw error;
    }
  }

  async revokeMultiplePermissionsFromRole(roleId: string, permissionCodes: string[]): Promise<void> {
    try {
      await this.roleRepository.removeMultiplePermissions(
        roleId,
        permissionCodes.map(c => c.toUpperCase())
      );
      logger.info(`Multiple permissions revoked from role ${roleId}`);
    } catch (error) {
      logger.error('Error revoking multiple permissions', error);
      throw error;
    }
  }

  async initializeDefaultRoles(): Promise<void> {
    try {
      const roles = [
        {
          code: 'SUPER_ADMIN',
          name: 'Super Administrator',
          isSystemRole: true,
          priority: 1000,
          permissions: [],
        },
        {
          code: 'ADMIN',
          name: 'Administrator',
          isSystemRole: true,
          priority: 900,
          permissions: [
            'USER_CREATE',
            'USER_UPDATE',
            'USER_DELETE',
            'USER_VIEW',
            'PROVIDER_CREATE',
            'PROVIDER_UPDATE',
            'PROVIDER_DELETE',
            'PROVIDER_VIEW',
            'CLIENT_VIEW',
            'TRADING_VIEW',
            'REPORT_VIEW',
            'SETTINGS_UPDATE',
          ],
        },
        {
          code: 'SERVICE_PROVIDER',
          name: 'Service Provider',
          isSystemRole: true,
          priority: 500,
          permissions: [
            'PROVIDER_VIEW',
            'CLIENT_VIEW',
            'TRADING_VIEW',
            'REPORT_VIEW',
          ],
        },
        {
          code: 'CLIENT',
          name: 'Client',
          isSystemRole: true,
          priority: 100,
          permissions: [
            'TRADING_CREATE',
            'TRADING_UPDATE',
            'TRADING_VIEW',
            'REPORT_VIEW',
          ],
        },
        {
          code: 'SUPPORT',
          name: 'Support Staff',
          isSystemRole: true,
          priority: 200,
          permissions: [
            'USER_VIEW',
            'CLIENT_VIEW',
            'TRADING_VIEW',
            'REPORT_VIEW',
          ],
        },
        {
          code: 'SUB_ADMIN',
          name: 'Sub Administrator',
          isSystemRole: true,
          priority: 800,
          permissions: [
            'USER_CREATE',
            'USER_UPDATE',
            'USER_VIEW',
            'CLIENT_CREATE',
            'CLIENT_UPDATE',
            'CLIENT_DELETE',
            'CLIENT_VIEW',
            'TRADING_VIEW',
            'REPORT_VIEW',
          ],
        },
      ];

      for (const role of roles) {
        const existing = await this.roleRepository.findByCode(role.code);
        if (!existing) {
          await this.roleRepository.create(role);
          logger.info(`Created default role: ${role.code}`);
        }
      }
    } catch (error) {
      logger.error('Error initializing default roles', error);
      throw error;
    }
  }

  async initializeDefaultPermissions(): Promise<void> {
    try {
      const permissions = [
        { code: 'USER_CREATE', name: 'Create User', category: 'USER', action: 'CREATE', resource: 'USER' },
        { code: 'USER_UPDATE', name: 'Update User', category: 'USER', action: 'UPDATE', resource: 'USER' },
        { code: 'USER_DELETE', name: 'Delete User', category: 'USER', action: 'DELETE', resource: 'USER' },
        { code: 'USER_VIEW', name: 'View User', category: 'USER', action: 'READ', resource: 'USER' },
        { code: 'PROVIDER_CREATE', name: 'Create Provider', category: 'PROVIDER', action: 'CREATE', resource: 'PROVIDER' },
        { code: 'PROVIDER_UPDATE', name: 'Update Provider', category: 'PROVIDER', action: 'UPDATE', resource: 'PROVIDER' },
        { code: 'PROVIDER_DELETE', name: 'Delete Provider', category: 'PROVIDER', action: 'DELETE', resource: 'PROVIDER' },
        { code: 'PROVIDER_VIEW', name: 'View Provider', category: 'PROVIDER', action: 'READ', resource: 'PROVIDER' },
        { code: 'CLIENT_CREATE', name: 'Create Client', category: 'CLIENT', action: 'CREATE', resource: 'CLIENT' },
        { code: 'CLIENT_UPDATE', name: 'Update Client', category: 'CLIENT', action: 'UPDATE', resource: 'CLIENT' },
        { code: 'CLIENT_DELETE', name: 'Delete Client', category: 'CLIENT', action: 'DELETE', resource: 'CLIENT' },
        { code: 'CLIENT_VIEW', name: 'View Client', category: 'CLIENT', action: 'READ', resource: 'CLIENT' },
        { code: 'TRADING_CREATE', name: 'Create Trade', category: 'TRADING', action: 'CREATE', resource: 'TRADING' },
        { code: 'TRADING_UPDATE', name: 'Update Trade', category: 'TRADING', action: 'UPDATE', resource: 'TRADING' },
        { code: 'TRADING_VIEW', name: 'View Trade', category: 'TRADING', action: 'READ', resource: 'TRADING' },
        { code: 'REPORT_VIEW', name: 'View Report', category: 'REPORT', action: 'READ', resource: 'REPORT' },
        { code: 'REPORT_EXPORT', name: 'Export Report', category: 'REPORT', action: 'EXPORT', resource: 'REPORT' },
        { code: 'SETTINGS_UPDATE', name: 'Update Settings', category: 'SETTINGS', action: 'UPDATE', resource: 'SETTINGS' },
      ];

      for (const permission of permissions) {
        const existing = await this.permissionRepository.findByCode(permission.code);
        if (!existing) {
          await this.permissionRepository.create(permission);
          logger.info(`Created default permission: ${permission.code}`);
        }
      }
    } catch (error) {
      logger.error('Error initializing default permissions', error);
      throw error;
    }
  }
}

export default RbacService;

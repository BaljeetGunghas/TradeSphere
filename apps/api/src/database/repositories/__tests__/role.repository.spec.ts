import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import RoleRepository from '../RoleRepository.js';
import { RoleModel } from '../../models/Role.model.js';

vi.mock('../../models/Role.model.js');

describe('RoleRepository', () => {
  let repository: RoleRepository;

  beforeEach(() => {
    repository = new RoleRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new role', async () => {
      const roleData = {
        code: 'TEST_ROLE',
        name: 'Test Role',
        permissions: ['USER_VIEW'],
      };

      const mockRole = {
        ...roleData,
        save: vi.fn().mockResolvedValue(roleData),
      };

      vi.mocked(RoleModel).mockImplementation(() => mockRole as any);

      const result = await repository.create(roleData);

      expect(result).toEqual(roleData);
    });
  });

  describe('findByCode', () => {
    it('should find role by code', async () => {
      const mockRole = {
        code: 'ADMIN',
        name: 'Administrator',
        permissions: ['USER_CREATE', 'USER_UPDATE'],
      };

      vi.mocked(RoleModel).findOne = vi.fn().mockResolvedValue(mockRole);

      const result = await repository.findByCode('ADMIN');

      expect(result).toEqual(mockRole);
      expect(RoleModel.findOne).toHaveBeenCalledWith({
        code: 'ADMIN',
        isActive: true,
      });
    });

    it('should return null if role not found', async () => {
      vi.mocked(RoleModel).findOne = vi.fn().mockResolvedValue(null);

      const result = await repository.findByCode('NONEXISTENT');

      expect(result).toBeNull();
    });
  });

  describe('findSystemRoles', () => {
    it('should find all system roles', async () => {
      const mockRoles = [
        { code: 'SUPER_ADMIN', isSystemRole: true },
        { code: 'ADMIN', isSystemRole: true },
      ];

      vi.mocked(RoleModel).find = vi.fn().mockResolvedValue(mockRoles);

      const result = await repository.findSystemRoles();

      expect(result).toEqual(mockRoles);
    });
  });

  describe('addPermission', () => {
    it('should add permission to role', async () => {
      const mockRole = {
        permissions: ['USER_VIEW', 'USER_CREATE'],
      };

      vi.mocked(RoleModel).findByIdAndUpdate = vi.fn().mockResolvedValue(mockRole);

      const result = await repository.addPermission('role-id', 'USER_UPDATE');

      expect(result).toEqual(mockRole);
      expect(RoleModel.findByIdAndUpdate).toHaveBeenCalled();
    });
  });

  describe('removePermission', () => {
    it('should remove permission from role', async () => {
      const mockRole = {
        permissions: ['USER_VIEW'],
      };

      vi.mocked(RoleModel).findByIdAndUpdate = vi.fn().mockResolvedValue(mockRole);

      const result = await repository.removePermission('role-id', 'USER_CREATE');

      expect(result).toEqual(mockRole);
    });
  });

  describe('hasPermission', () => {
    it('should return true if role has permission', async () => {
      const mockRole = {
        permissions: ['USER_VIEW', 'USER_CREATE'],
      };

      vi.mocked(RoleModel).findById = vi.fn().mockResolvedValue(mockRole);

      const result = await repository.hasPermission('role-id', 'USER_VIEW');

      expect(result).toBe(true);
    });

    it('should return false if role lacks permission', async () => {
      const mockRole = {
        permissions: ['USER_VIEW'],
      };

      vi.mocked(RoleModel).findById = vi.fn().mockResolvedValue(mockRole);

      const result = await repository.hasPermission('role-id', 'USER_CREATE');

      expect(result).toBe(false);
    });

    it('should return false if role not found', async () => {
      vi.mocked(RoleModel).findById = vi.fn().mockResolvedValue(null);

      const result = await repository.hasPermission('role-id', 'USER_VIEW');

      expect(result).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    it('should return true if role has all permissions', async () => {
      const mockRole = {
        permissions: ['USER_VIEW', 'USER_CREATE', 'USER_UPDATE'],
      };

      vi.mocked(RoleModel).findById = vi.fn().mockResolvedValue(mockRole);

      const result = await repository.hasAllPermissions('role-id', ['USER_VIEW', 'USER_CREATE']);

      expect(result).toBe(true);
    });

    it('should return false if role lacks any permission', async () => {
      const mockRole = {
        permissions: ['USER_VIEW'],
      };

      vi.mocked(RoleModel).findById = vi.fn().mockResolvedValue(mockRole);

      const result = await repository.hasAllPermissions('role-id', ['USER_VIEW', 'USER_CREATE']);

      expect(result).toBe(false);
    });
  });

  describe('delete', () => {
    it('should soft delete role', async () => {
      const mockRole = { isActive: false };

      vi.mocked(RoleModel).findByIdAndUpdate = vi.fn().mockResolvedValue(mockRole);

      await repository.delete('role-id');

      expect(RoleModel.findByIdAndUpdate).toHaveBeenCalledWith(
        'role-id',
        { isActive: false },
        { new: true }
      );
    });
  });
});

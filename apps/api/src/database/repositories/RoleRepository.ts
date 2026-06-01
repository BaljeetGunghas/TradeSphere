import { RoleModel, type IRole } from '../models/Role.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('RoleRepository');

export class RoleRepository {
  async create(roleData: Partial<IRole>): Promise<IRole> {
    try {
      const role = new RoleModel(roleData);
      return await role.save();
    } catch (error) {
      logger.error('Error creating role', error);
      throw error;
    }
  }

  async findById(id: string): Promise<IRole | null> {
    return RoleModel.findById(id);
  }

  async findByCode(code: string): Promise<IRole | null> {
    return RoleModel.findOne({ code: code.toUpperCase(), isActive: true });
  }

  async findByCodes(codes: string[]): Promise<IRole[]> {
    return RoleModel.find({
      code: { $in: codes.map(c => c.toUpperCase()) },
      isActive: true,
    });
  }

  async findAll(includeInactive: boolean = false): Promise<IRole[]> {
    const query = includeInactive ? {} : { isActive: true };
    return RoleModel.find(query).sort({ priority: -1, code: 1 });
  }

  async findAllPaginated(page: number = 1, limit: number = 10, includeInactive: boolean = false): Promise<{
    roles: IRole[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = includeInactive ? {} : { isActive: true };

    const roles = await RoleModel.find(query).skip(skip).limit(limit).sort({ priority: -1, code: 1 });
    const total = await RoleModel.countDocuments(query);

    return { roles, total };
  }

  async findSystemRoles(): Promise<IRole[]> {
    return RoleModel.find({ isSystemRole: true, isActive: true }).sort({ priority: -1 });
  }

  async findTenantRoles(tenantId: string): Promise<IRole[]> {
    return RoleModel.find({ tenantId, isActive: true }).sort({ priority: -1 });
  }

  async search(query: string): Promise<IRole[]> {
    return RoleModel.find({
      $or: [
        { code: new RegExp(query, 'i') },
        { name: new RegExp(query, 'i') },
        { description: new RegExp(query, 'i') },
      ],
      isActive: true,
    }).sort({ code: 1 });
  }

  async update(id: string, updateData: Partial<IRole>): Promise<IRole | null> {
    return RoleModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async addPermission(id: string, permissionCode: string): Promise<IRole | null> {
    return RoleModel.findByIdAndUpdate(
      id,
      { $addToSet: { permissions: permissionCode } },
      { new: true }
    );
  }

  async removePermission(id: string, permissionCode: string): Promise<IRole | null> {
    return RoleModel.findByIdAndUpdate(
      id,
      { $pull: { permissions: permissionCode } },
      { new: true }
    );
  }

  async addMultiplePermissions(id: string, permissionCodes: string[]): Promise<IRole | null> {
    return RoleModel.findByIdAndUpdate(
      id,
      { $addToSet: { permissions: { $each: permissionCodes } } },
      { new: true }
    );
  }

  async removeMultiplePermissions(id: string, permissionCodes: string[]): Promise<IRole | null> {
    return RoleModel.findByIdAndUpdate(
      id,
      { $pullAll: { permissions: permissionCodes } },
      { new: true }
    );
  }

  async delete(id: string): Promise<any> {
    return RoleModel.findByIdAndUpdate(id, { isActive: false }, { new: true });
  }

  async hardDelete(id: string): Promise<any> {
    return RoleModel.findByIdAndDelete(id);
  }

  async count(): Promise<number> {
    return RoleModel.countDocuments({ isActive: true });
  }

  async bulkCreate(roles: Partial<IRole>[]): Promise<IRole[]> {
    return RoleModel.insertMany(roles);
  }

  async getPermissions(roleId: string): Promise<string[]> {
    const role = await RoleModel.findById(roleId);
    return role?.permissions || [];
  }

  async hasPermission(roleId: string, permissionCode: string): Promise<boolean> {
    const role = await RoleModel.findById(roleId);
    return role?.permissions.includes(permissionCode.toUpperCase()) || false;
  }

  async hasAnyPermission(roleId: string, permissionCodes: string[]): Promise<boolean> {
    const role = await RoleModel.findById(roleId);
    if (!role) return false;
    const upperCodes = permissionCodes.map(c => c.toUpperCase());
    return upperCodes.some(code => role.permissions.includes(code));
  }

  async hasAllPermissions(roleId: string, permissionCodes: string[]): Promise<boolean> {
    const role = await RoleModel.findById(roleId);
    if (!role) return false;
    const upperCodes = permissionCodes.map(c => c.toUpperCase());
    return upperCodes.every(code => role.permissions.includes(code));
  }
}

export default RoleRepository;

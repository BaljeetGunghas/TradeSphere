import { PermissionModel, type IPermission } from '../models/Permission.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('PermissionRepository');

export class PermissionRepository {
  async create(permissionData: Partial<IPermission>): Promise<IPermission> {
    try {
      const permission = new PermissionModel(permissionData);
      return await permission.save();
    } catch (error) {
      logger.error('Error creating permission', error);
      throw error;
    }
  }

  async findById(id: string): Promise<IPermission | null> {
    return PermissionModel.findById(id);
  }

  async findByCode(code: string): Promise<IPermission | null> {
    return PermissionModel.findOne({ code: code.toUpperCase() });
  }

  async findByCodes(codes: string[]): Promise<IPermission[]> {
    return PermissionModel.find({ code: { $in: codes.map(c => c.toUpperCase()) } });
  }

  async findByCategory(category: string): Promise<IPermission[]> {
    return PermissionModel.find({ category }).sort({ code: 1 });
  }

  async findByResource(resource: string): Promise<IPermission[]> {
    return PermissionModel.find({ resource }).sort({ code: 1 });
  }

  async findAll(): Promise<IPermission[]> {
    return PermissionModel.find().sort({ category: 1, code: 1 });
  }

  async findAllPaginated(page: number = 1, limit: number = 10): Promise<{
    permissions: IPermission[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const permissions = await PermissionModel.find().skip(skip).limit(limit).sort({ category: 1, code: 1 });
    const total = await PermissionModel.countDocuments();
    return { permissions, total };
  }

  async search(query: string): Promise<IPermission[]> {
    return PermissionModel.find({
      $or: [
        { code: new RegExp(query, 'i') },
        { name: new RegExp(query, 'i') },
        { description: new RegExp(query, 'i') },
      ],
    }).sort({ code: 1 });
  }

  async update(id: string, updateData: Partial<IPermission>): Promise<IPermission | null> {
    return PermissionModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async delete(id: string): Promise<any> {
    return PermissionModel.findByIdAndDelete(id);
  }

  async bulkCreate(permissions: Partial<IPermission>[]): Promise<IPermission[]> {
    return PermissionModel.insertMany(permissions);
  }

  async count(): Promise<number> {
    return PermissionModel.countDocuments();
  }
}

export default PermissionRepository;

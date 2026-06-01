/**
 * User Repository
 * Data access layer for User model
 */

import { UserModel, type IUser } from '../models/User.model.js';
import type { UserRole, UserStatus } from '@repo/types';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('UserRepository');

export class UserRepository {
  async create(userData: Partial<IUser>): Promise<IUser> {
    try {
      const user = new UserModel(userData);
      return await user.save();
    } catch (error) {
      logger.error('Error creating user', error);
      throw error;
    }
  }

  async findById(id: string): Promise<IUser | null> {
    return UserModel.findById(id);
  }

  async findByUUID(uuid: string): Promise<IUser | null> {
    return UserModel.findOne({ uuid });
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase() });
  }

  async findByEmailWithPassword(email: string): Promise<IUser | null> {
    return UserModel.findOne({ email: email.toLowerCase() }).select('+password');
  }

  async findByPhone(phone: string): Promise<IUser | null> {
    return UserModel.findOne({ phone });
  }

  async findByPanCard(panCard: string): Promise<IUser | null> {
    return UserModel.findOne({ 'profile.panCard': panCard });
  }

  async findByAadhaar(aadhaar: string): Promise<IUser | null> {
    return UserModel.findOne({ 'profile.aadhaar': aadhaar });
  }

  async findActiveByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({
      email: email.toLowerCase(),
      status: 'ACTIVE',
      deletedAt: null,
    });
  }

  async findAll(
    filter: Record<string, any> = {},
    page: number = 1,
    limit: number = 10
  ): Promise<{ users: IUser[]; total: number }> {
    const skip = (page - 1) * limit;
    const query = {
      ...filter,
      deletedAt: null,
    };

    const users = await UserModel.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await UserModel.countDocuments(query);

    return { users, total };
  }

  async findByRole(role: UserRole, page: number = 1, limit: number = 10): Promise<{
    users: IUser[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = {
      role,
      status: 'ACTIVE',
      deletedAt: null,
    };

    const users = await UserModel.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await UserModel.countDocuments(query);

    return { users, total };
  }

  async findByStatus(status: UserStatus, page: number = 1, limit: number = 10): Promise<{
    users: IUser[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const users = await UserModel.find({ status })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await UserModel.countDocuments({ status });

    return { users, total };
  }

  async search(
    query: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ users: IUser[]; total: number }> {
    const skip = (page - 1) * limit;
    const searchQuery = {
      $or: [
        { email: new RegExp(query, 'i') },
        { firstName: new RegExp(query, 'i') },
        { lastName: new RegExp(query, 'i') },
        { phone: new RegExp(query, 'i') },
      ],
      deletedAt: null,
    };

    const users = await UserModel.find(searchQuery).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await UserModel.countDocuments(searchQuery);

    return { users, total };
  }

  async update(id: string, updateData: Partial<IUser>): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async updateByEmail(email: string, updateData: Partial<IUser>): Promise<IUser | null> {
    return UserModel.findOneAndUpdate(
      { email: email.toLowerCase() },
      updateData,
      { new: true }
    );
  }

  async incrementLoginAttempts(email: string): Promise<IUser | null> {
    return UserModel.findOneAndUpdate(
      { email: email.toLowerCase() },
      {
        $inc: { loginAttempts: 1 },
        $set: { lockUntil: new Date(Date.now() + 15 * 60 * 1000) },
      },
      { new: true }
    );
  }

  async resetLoginAttempts(email: string): Promise<IUser | null> {
    return UserModel.findOneAndUpdate(
      { email: email.toLowerCase() },
      {
        $set: { loginAttempts: 0, lockUntil: null, lastLoginAt: new Date() },
      },
      { new: true }
    );
  }

  async updateLastLogin(id: string, ipAddress: string): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(
      id,
      {
        $set: { lastLoginAt: new Date(), lastLoginIp: ipAddress },
        $inc: { loginAttempts: 0 },
      },
      { new: true }
    );
  }

  async delete(id: string): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, { deletedAt: new Date(), status: 'DELETED' }, { new: true });
  }

  async softDelete(id: string): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(
      id,
      { deletedAt: new Date(), status: 'DELETED' },
      { new: true }
    );
  }

  async bulkCreate(users: Partial<IUser>[]): Promise<IUser[]> {
    return UserModel.insertMany(users);
  }

  async bulkUpdate(ids: string[], updateData: Partial<IUser>): Promise<any> {
    return UserModel.updateMany({ _id: { $in: ids } }, updateData);
  }

  async bulkDelete(ids: string[]): Promise<any> {
    return UserModel.updateMany(
      { _id: { $in: ids } },
      { deletedAt: new Date(), status: 'DELETED' }
    );
  }

  async count(filter: Record<string, any> = {}): Promise<number> {
    return UserModel.countDocuments({ ...filter, deletedAt: null });
  }

  async findByTenantId(tenantId: string, page: number = 1, limit: number = 10): Promise<{
    users: IUser[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = { tenantId, deletedAt: null };

    const users = await UserModel.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await UserModel.countDocuments(query);

    return { users, total };
  }

  async findUnverifiedEmails(minutesOld: number = 24 * 60): Promise<IUser[]> {
    const cutoffTime = new Date(Date.now() - minutesOld * 60 * 1000);
    return UserModel.find({
      emailVerified: false,
      createdAt: { $lt: cutoffTime },
      deletedAt: null,
    });
  }
}

export default UserRepository;

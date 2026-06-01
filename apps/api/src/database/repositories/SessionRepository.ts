/**
 * Session Repository
 * Data access layer for Session model
 */

import { SessionModel, type ISession } from '../models/Session.model.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('SessionRepository');

export class SessionRepository {
  async create(sessionData: Partial<ISession>): Promise<ISession> {
    try {
      const session = new SessionModel(sessionData);
      return await session.save();
    } catch (error) {
      logger.error('Error creating session', error);
      throw error;
    }
  }

  async findById(id: string): Promise<ISession | null> {
    return SessionModel.findById(id);
  }

  async findByAccessToken(accessToken: string): Promise<ISession | null> {
    return SessionModel.findOne({ accessToken }).select('+accessToken');
  }

  async findByRefreshToken(refreshToken: string): Promise<ISession | null> {
    return SessionModel.findOne({ refreshToken }).select('+refreshToken');
  }

  async findByUserIdAndDeviceId(userId: string, deviceId: string): Promise<ISession | null> {
    return SessionModel.findOne({
      userId,
      deviceId,
      isActive: true,
    });
  }

  async findActiveSessionsByUserId(userId: string): Promise<ISession[]> {
    return SessionModel.find({
      userId,
      isActive: true,
      revokedAt: null,
    }).sort({ lastUsedAt: -1 });
  }

  async findAllSessionsByUserId(userId: string, page: number = 1, limit: number = 10): Promise<{
    sessions: ISession[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = { userId };

    const sessions = await SessionModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ lastUsedAt: -1 });
    const total = await SessionModel.countDocuments(query);

    return { sessions, total };
  }

  async findDevicesByUserId(userId: string): Promise<ISession[]> {
    return SessionModel.find({ userId, isActive: true })
      .select('deviceId deviceName browser os lastUsedAt')
      .sort({ lastUsedAt: -1 });
  }

  async update(id: string, updateData: Partial<ISession>): Promise<ISession | null> {
    return SessionModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async updateLastUsedAt(id: string): Promise<ISession | null> {
    return SessionModel.findByIdAndUpdate(id, { lastUsedAt: new Date() }, { new: true });
  }

  async updateLastUsedAtByRefreshToken(refreshToken: string): Promise<ISession | null> {
    return SessionModel.findOneAndUpdate(
      { refreshToken },
      { lastUsedAt: new Date() },
      { new: true }
    ).select('+refreshToken');
  }

  async revokeSession(id: string): Promise<ISession | null> {
    return SessionModel.findByIdAndUpdate(
      id,
      {
        isActive: false,
        revokedAt: new Date(),
      },
      { new: true }
    );
  }

  async revokeSessionsByUserId(userId: string): Promise<any> {
    return SessionModel.updateMany(
      { userId },
      {
        isActive: false,
        revokedAt: new Date(),
      }
    );
  }

  async revokeSessionsByUserIdExcept(userId: string, deviceId: string): Promise<any> {
    return SessionModel.updateMany(
      { userId, deviceId: { $ne: deviceId } },
      {
        isActive: false,
        revokedAt: new Date(),
      }
    );
  }

  async revokeStaleSessions(daysOld: number = 30): Promise<any> {
    const cutoffDate = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
    return SessionModel.updateMany(
      {
        lastUsedAt: { $lt: cutoffDate },
        isActive: true,
      },
      {
        isActive: false,
        revokedAt: new Date(),
      }
    );
  }

  async delete(id: string): Promise<any> {
    return SessionModel.findByIdAndDelete(id);
  }

  async deleteByUserId(userId: string): Promise<any> {
    return SessionModel.deleteMany({ userId });
  }

  async deleteExpiredSessions(): Promise<any> {
    return SessionModel.deleteMany({
      $or: [
        { accessTokenExpiresAt: { $lt: new Date() } },
        { refreshTokenExpiresAt: { $lt: new Date() } },
      ],
    });
  }

  async count(filter: Record<string, any> = {}): Promise<number> {
    return SessionModel.countDocuments(filter);
  }

  async countActiveByUserId(userId: string): Promise<number> {
    return SessionModel.countDocuments({
      userId,
      isActive: true,
      revokedAt: null,
    });
  }

  async findExpiredSessions(page: number = 1, limit: number = 100): Promise<{
    sessions: ISession[];
    total: number;
  }> {
    const skip = (page - 1) * limit;
    const query = {
      $or: [
        { accessTokenExpiresAt: { $lt: new Date() } },
        { refreshTokenExpiresAt: { $lt: new Date() } },
      ],
    };

    const sessions = await SessionModel.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await SessionModel.countDocuments(query);

    return { sessions, total };
  }

  async findByDeviceFingerprint(userId: string, fingerprint: string): Promise<ISession | null> {
    return SessionModel.findOne({
      userId,
      deviceId: fingerprint,
      isActive: true,
    });
  }

  async validateAccessToken(
    userId: string,
    accessToken: string,
    deviceId: string
  ): Promise<ISession | null> {
    return SessionModel.findOne({
      userId,
      accessToken,
      deviceId,
      isActive: true,
      revokedAt: null,
      accessTokenExpiresAt: { $gt: new Date() },
    }).select('+accessToken');
  }

  async validateRefreshToken(userId: string, refreshToken: string): Promise<ISession | null> {
    return SessionModel.findOne({
      userId,
      refreshToken,
      isActive: true,
      revokedAt: null,
      refreshTokenExpiresAt: { $gt: new Date() },
    }).select('+refreshToken');
  }
}

export default SessionRepository;

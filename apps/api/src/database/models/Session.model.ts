/**
 * Session Model
 * Mongoose schema for session/token documents
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface ISession extends Document {
  userId: string;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
  ipAddress: string;
  userAgent: string;
  deviceId: string;
  deviceName: string;
  browser: string;
  os: string;
  isActive: boolean;
  lastUsedAt: Date;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    accessToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
      select: false,
    },
    refreshToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
      select: false,
    },
    accessTokenExpiresAt: {
      type: Date,
      required: true,
      index: true,
      expires: 3600,
    },
    refreshTokenExpiresAt: {
      type: Date,
      required: true,
      index: true,
      expires: 604800,
    },
    ipAddress: {
      type: String,
      required: true,
    },
    userAgent: {
      type: String,
      required: true,
    },
    deviceId: {
      type: String,
      required: true,
      index: true,
    },
    deviceName: String,
    browser: String,
    os: String,
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastUsedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    revokedAt: {
      type: Date,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index({ userId: 1, isActive: 1 });
sessionSchema.index({ userId: 1, deviceId: 1 });
sessionSchema.index({ createdAt: -1 });

sessionSchema.methods.revoke = function () {
  this.isActive = false;
  this.revokedAt = new Date();
};

sessionSchema.methods.isExpired = function (): boolean {
  return this.accessTokenExpiresAt < new Date();
};

sessionSchema.methods.isRefreshTokenExpired = function (): boolean {
  return this.refreshTokenExpiresAt < new Date();
};

export const SessionModel = mongoose.model<ISession>('Session', sessionSchema);
export default SessionModel;

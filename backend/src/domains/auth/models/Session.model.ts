/**
 * SESSION MODEL
 * Manages user sessions for authentication tracking
 * Includes device information and token management
 */

import { Schema, Document, Types, model } from 'mongoose';
import { DeviceType } from '../../../common/types/enum.types';
import { JWT_CONFIG } from '../../../config/constants';

// ============================================================================
// TYPESCRIPT INTERFACE
// ============================================================================

export interface ISession extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  deviceId: string;

  // Tokens
  accessToken: string;
  accessTokenExpiresAt: Date;
  refreshToken: string;
  refreshTokenExpiresAt: Date;

  // Device information
  ipAddress: string;
  userAgent: string;
  deviceName: string;
  deviceType: DeviceType;
  osName: string;
  osVersion: string;
  browserName: string;
  browserVersion: string;

  // Status
  isActive: boolean;
  lastActivityAt: Date;

  // Audit
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date; // For TTL index

  // Methods
  isExpired(): boolean;
  isRefreshTokenExpired(): boolean;
  updateLastActivity(): Promise<void>;
  revoke(): Promise<void>;
}

// ============================================================================
// MONGOOSE SCHEMA
// ============================================================================

const SessionSchema = new Schema<ISession>(
  {
    // Identifiers
    uuid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenant_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'Tenant',
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'User',
    },
    deviceId: {
      type: String,
      required: true,
    },

    // Tokens
    accessToken: {
      type: String,
      required: true,
      index: true,
    },
    accessTokenExpiresAt: {
      type: Date,
      required: true,
    },
    refreshToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
      sparse: false,
    },
    refreshTokenExpiresAt: {
      type: Date,
      required: true,
      index: true,
    },

    // Device information
    ipAddress: {
      type: String,
      required: true,
      index: true,
    },
    userAgent: {
      type: String,
      required: true,
    },
    deviceName: {
      type: String,
      required: true,
    },
    deviceType: {
      type: String,
      enum: Object.values(DeviceType),
      required: true,
    },
    osName: {
      type: String,
      required: true,
    },
    osVersion: {
      type: String,
      required: true,
    },
    browserName: {
      type: String,
      required: true,
    },
    browserVersion: {
      type: String,
      required: true,
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastActivityAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },

    // Audit
    createdAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    updatedAt: {
      type: Date,
      default: () => new Date(),
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index - auto delete
    },
  },
  {
    timestamps: false,
    collection: 'sessions',
  }
);

// ============================================================================
// COMPOUND INDEXES
// ============================================================================

// User sessions
SessionSchema.index({ userId: 1, isActive: 1 });

// Tenant sessions
SessionSchema.index({ tenant_id: 1, userId: 1 });

// Device sessions
SessionSchema.index({ userId: 1, deviceId: 1 });

// Active sessions by tenant and user
SessionSchema.index({ tenant_id: 1, userId: 1, isActive: 1 });

// ============================================================================
// INSTANCE METHODS
// ============================================================================

SessionSchema.methods.isExpired = function (): boolean {
  return new Date() > this.accessTokenExpiresAt;
};

SessionSchema.methods.isRefreshTokenExpired = function (): boolean {
  return new Date() > this.refreshTokenExpiresAt;
};

SessionSchema.methods.updateLastActivity = async function (): Promise<void> {
  this.lastActivityAt = new Date();
  await this.save();
};

SessionSchema.methods.revoke = async function (): Promise<void> {
  this.isActive = false;
  await this.save();
};

// ============================================================================
// STATIC METHODS
// ============================================================================

SessionSchema.statics.findByRefreshToken = function (refreshToken: string, tenantId: Types.ObjectId) {
  return this.findOne({
    refreshToken,
    tenant_id: tenantId,
    isActive: true,
  });
};

SessionSchema.statics.findActiveSessionsByUser = function (userId: Types.ObjectId, tenantId: Types.ObjectId) {
  return this.find({
    userId,
    tenant_id: tenantId,
    isActive: true,
    refreshTokenExpiresAt: { $gt: new Date() },
  });
};

SessionSchema.statics.revokeAllUserSessions = function (userId: Types.ObjectId, tenantId: Types.ObjectId) {
  return this.updateMany(
    {
      userId,
      tenant_id: tenantId,
    },
    {
      isActive: false,
      updatedAt: new Date(),
    }
  );
};

// ============================================================================
// MODEL
// ============================================================================

export const Session = model<ISession>('Session', SessionSchema);

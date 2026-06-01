/**
 * DEVICE MODEL
 * Tracks user devices for security and multi-device management
 */

import { Schema, Document, Types, model } from 'mongoose';
import { DeviceType } from '../../../common/types/enum.types';

// ============================================================================
// TYPESCRIPT INTERFACE
// ============================================================================

export interface IDevice extends Document {
  // Identifiers
  uuid: string;
  _id: Types.ObjectId;
  tenant_id: Types.ObjectId;
  userId: Types.ObjectId;
  deviceId: string;

  // Device information
  deviceName: string;
  deviceType: DeviceType;
  osName: string;
  osVersion: string;
  browserName: string;
  browserVersion: string;

  // Push notifications
  pushToken?: string;

  // Network
  ipAddress: string;

  // Status
  isActive: boolean;
  lastUsedAt: Date;

  // Audit
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

// ============================================================================
// MONGOOSE SCHEMA
// ============================================================================

const DeviceSchema = new Schema<IDevice>(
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

    // Device information
    deviceName: {
      type: String,
      required: true,
      maxlength: 100,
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

    // Push notifications
    pushToken: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
    },

    // Network
    ipAddress: {
      type: String,
      required: true,
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastUsedAt: {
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
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: false,
    collection: 'devices',
  }
);

// ============================================================================
// COMPOUND INDEXES
// ============================================================================

// User devices
DeviceSchema.index({ userId: 1, deviceId: 1 }, { unique: true });

// Active user devices
DeviceSchema.index({ userId: 1, isActive: 1 });

// Tenant user devices
DeviceSchema.index({ tenant_id: 1, userId: 1, isDeleted: 1 });

// Device tracking
DeviceSchema.index({ deviceId: 1, lastUsedAt: -1 });

// ============================================================================
// INSTANCE METHODS
// ============================================================================

DeviceSchema.methods.updateLastUsed = async function (): Promise<void> {
  this.lastUsedAt = new Date();
  await this.save();
};

// ============================================================================
// STATIC METHODS
// ============================================================================

DeviceSchema.statics.findByDeviceId = function (deviceId: string, userId: Types.ObjectId) {
  return this.findOne({
    deviceId,
    userId,
    isDeleted: false,
  });
};

DeviceSchema.statics.findActiveDevices = function (userId: Types.ObjectId) {
  return this.find({
    userId,
    isActive: true,
    isDeleted: false,
  });
};

// ============================================================================
// MODEL
// ============================================================================

export const Device = model<IDevice>('Device', DeviceSchema);

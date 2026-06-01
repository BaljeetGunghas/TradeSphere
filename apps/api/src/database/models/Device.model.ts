/**
 * Device Model
 * Mongoose schema for tracking user devices
 */

import mongoose, { Document, Schema } from 'mongoose';

export interface IDevice extends Document {
  userId: string;
  deviceId: string;
  deviceName: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  os: string;
  osVersion: string;
  appVersion?: string;
  ipAddress: string;
  location?: {
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  fingerprint: string;
  pushNotificationToken?: string;
  isVerified: boolean;
  isTrusted: boolean;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const deviceSchema = new Schema<IDevice>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    deviceId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    deviceName: {
      type: String,
      required: true,
    },
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop'],
      required: true,
    },
    browser: {
      type: String,
      required: true,
    },
    os: {
      type: String,
      required: true,
    },
    osVersion: String,
    appVersion: String,
    ipAddress: {
      type: String,
      required: true,
      index: true,
    },
    location: {
      city: String,
      state: String,
      country: String,
      latitude: Number,
      longitude: Number,
    },
    fingerprint: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    pushNotificationToken: {
      type: String,
      sparse: true,
      unique: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isTrusted: {
      type: Boolean,
      default: false,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

deviceSchema.index({ userId: 1, isVerified: 1 });
deviceSchema.index({ userId: 1, isTrusted: 1 });
deviceSchema.index({ createdAt: -1 });

deviceSchema.methods.updateActivity = function () {
  this.lastActivityAt = new Date();
};

export const DeviceModel = mongoose.model<IDevice>('Device', deviceSchema);
export default DeviceModel;

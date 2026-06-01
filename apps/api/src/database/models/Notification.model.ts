import mongoose, { Schema, Document } from 'mongoose';
import { IAuditLog } from '@repo/types';

export interface INotification extends Document {
  _id: string;
  userId: string;
  type: 'SYSTEM' | 'TRADE' | 'PORTFOLIO' | 'WATCHLIST' | 'PROVIDER' | 'CLIENT' | 'SUBSCRIPTION' | 'PAYMENT' | 'LEARNING' | 'COMPETITION' | 'AI';
  title: string;
  message: string;
  description?: string;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'READ';
  channels: Array<'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH'>;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  templateId?: string;
  templateName?: string;
  templateVariables?: Record<string, any>;
  data?: Record<string, any>;
  relatedEntity?: {
    type: string;
    id: string;
  };
  recipient: {
    userId: string;
    email?: string;
    phone?: string;
    language?: string;
  };
  sender?: {
    userId?: string;
    name: string;
    type: 'SYSTEM' | 'USER' | 'PROVIDER';
  };
  delivery: {
    inApp?: {
      status: 'PENDING' | 'DELIVERED' | 'FAILED';
      deliveredAt?: Date;
      readAt?: Date;
      failureReason?: string;
    };
    email?: {
      status: 'PENDING' | 'SENT' | 'FAILED' | 'DELIVERED';
      sentAt?: Date;
      deliveredAt?: Date;
      failureReason?: string;
    };
    sms?: {
      status: 'PENDING' | 'SENT' | 'FAILED' | 'DELIVERED';
      sentAt?: Date;
      failureReason?: string;
    };
    whatsapp?: {
      status: 'PENDING' | 'SENT' | 'FAILED' | 'DELIVERED';
      sentAt?: Date;
      failureReason?: string;
    };
    push?: {
      status: 'PENDING' | 'SENT' | 'FAILED' | 'DELIVERED';
      sentAt?: Date;
      failureReason?: string;
    };
  };
  retry?: {
    count: number;
    lastAttemptAt?: Date;
    nextRetryAt?: Date;
  };
  actions?: Array<{
    label: string;
    url: string;
    type: 'LINK' | 'BUTTON';
  }>;
  attachments?: Array<{
    fileName: string;
    fileUrl: string;
    fileType: string;
  }>;
  tags?: string[];
  archived: boolean;
  auditLog: IAuditLog[];
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI'],
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ['PENDING', 'SENT', 'DELIVERED', 'FAILED', 'READ'],
      default: 'PENDING',
      index: true,
    },
    channels: [
      {
        type: String,
        enum: ['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'],
      },
    ],
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    templateId: { type: String },
    templateName: { type: String },
    templateVariables: { type: Schema.Types.Mixed },
    data: { type: Schema.Types.Mixed },
    relatedEntity: {
      type: { type: String },
      id: { type: String },
    },
    recipient: {
      userId: { type: String, required: true },
      email: { type: String },
      phone: { type: String },
      language: { type: String, default: 'en' },
    },
    sender: {
      userId: { type: String },
      name: { type: String, required: true },
      type: { type: String, enum: ['SYSTEM', 'USER', 'PROVIDER'], default: 'SYSTEM' },
    },
    delivery: {
      inApp: {
        status: { type: String, enum: ['PENDING', 'DELIVERED', 'FAILED'] },
        deliveredAt: { type: Date },
        readAt: { type: Date },
        failureReason: { type: String },
      },
      email: {
        status: { type: String, enum: ['PENDING', 'SENT', 'FAILED', 'DELIVERED'] },
        sentAt: { type: Date },
        deliveredAt: { type: Date },
        failureReason: { type: String },
      },
      sms: {
        status: { type: String, enum: ['PENDING', 'SENT', 'FAILED', 'DELIVERED'] },
        sentAt: { type: Date },
        failureReason: { type: String },
      },
      whatsapp: {
        status: { type: String, enum: ['PENDING', 'SENT', 'FAILED', 'DELIVERED'] },
        sentAt: { type: Date },
        failureReason: { type: String },
      },
      push: {
        status: { type: String, enum: ['PENDING', 'SENT', 'FAILED', 'DELIVERED'] },
        sentAt: { type: Date },
        failureReason: { type: String },
      },
    },
    retry: {
      count: { type: Number, default: 0 },
      lastAttemptAt: { type: Date },
      nextRetryAt: { type: Date },
    },
    actions: [
      {
        label: { type: String },
        url: { type: String },
        type: { type: String, enum: ['LINK', 'BUTTON'] },
      },
    ],
    attachments: [
      {
        fileName: { type: String },
        fileUrl: { type: String },
        fileType: { type: String },
      },
    ],
    tags: [{ type: String }],
    archived: { type: Boolean, default: false },
    auditLog: [
      {
        action: { type: String, required: true },
        performedBy: { type: String, required: true },
        details: { type: Schema.Types.Mixed },
        timestamp: { type: Date, default: () => new Date() },
      },
    ],
    deletedAt: { type: Date },
  },
  {
    timestamps: true,
    strict: true,
  }
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, status: 1 });
notificationSchema.index({ userId: 1, type: 1 });
notificationSchema.index({ status: 1, 'delivery.inApp.readAt': 1 });
notificationSchema.index({ 'recipient.userId': 1 });
notificationSchema.index({ createdAt: -1 });

export default mongoose.model<INotification>('Notification', notificationSchema, 'notifications');

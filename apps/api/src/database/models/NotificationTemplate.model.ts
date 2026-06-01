import mongoose, { Schema, Document } from 'mongoose';
import { IAuditLog } from '@repo/types';

export interface INotificationTemplate extends Document {
  _id: string;
  code: string;
  name: string;
  description?: string;
  type: 'SYSTEM' | 'TRADE' | 'PORTFOLIO' | 'WATCHLIST' | 'PROVIDER' | 'CLIENT' | 'SUBSCRIPTION' | 'PAYMENT' | 'LEARNING' | 'COMPETITION' | 'AI';
  channels: Array<'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH'>;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  content: {
    inApp?: {
      title: string;
      message: string;
      description?: string;
    };
    email?: {
      subject: string;
      htmlTemplate: string;
      textTemplate?: string;
    };
    sms?: {
      template: string;
    };
    whatsapp?: {
      template: string;
    };
    push?: {
      title: string;
      body: string;
      imageUrl?: string;
    };
  };
  variables?: Array<{
    name: string;
    type: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'DATE' | 'OBJECT';
    required: boolean;
    description?: string;
  }>;
  tags?: string[];
  isActive: boolean;
  createdBy: string;
  updatedBy: string;
  auditLog: IAuditLog[];
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationTemplateSchema = new Schema<INotificationTemplate>(
  {
    code: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String },
    type: {
      type: String,
      enum: ['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI'],
      required: true,
      index: true,
    },
    channels: [
      {
        type: String,
        enum: ['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'],
      },
    ],
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    content: {
      inApp: {
        title: { type: String },
        message: { type: String },
        description: { type: String },
      },
      email: {
        subject: { type: String },
        htmlTemplate: { type: String },
        textTemplate: { type: String },
      },
      sms: {
        template: { type: String },
      },
      whatsapp: {
        template: { type: String },
      },
      push: {
        title: { type: String },
        body: { type: String },
        imageUrl: { type: String },
      },
    },
    variables: [
      {
        name: { type: String, required: true },
        type: { type: String, enum: ['STRING', 'NUMBER', 'BOOLEAN', 'DATE', 'OBJECT'], required: true },
        required: { type: Boolean, default: false },
        description: { type: String },
      },
    ],
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String, required: true },
    updatedBy: { type: String, required: true },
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

notificationTemplateSchema.index({ type: 1, isActive: 1 });
notificationTemplateSchema.index({ createdAt: -1 });

export default mongoose.model<INotificationTemplate>('NotificationTemplate', notificationTemplateSchema, 'notification_templates');

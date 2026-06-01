import mongoose, { Schema, Document } from 'mongoose';

export interface INotificationPreference extends Document {
  _id: string;
  userId: string;
  preferences: {
    notificationsEnabled: boolean;
    emailEnabled: boolean;
    smsEnabled: boolean;
    whatsappEnabled: boolean;
    pushEnabled: boolean;
    inAppEnabled: boolean;
    frequency: 'REAL_TIME' | 'HOURLY' | 'DAILY' | 'WEEKLY' | 'NEVER';
    quietHours?: {
      enabled: boolean;
      startTime?: string;
      endTime?: string;
      timezone?: string;
    };
    language: string;
    timezone: string;
  };
  notificationTypes: Array<{
    type: 'SYSTEM' | 'TRADE' | 'PORTFOLIO' | 'WATCHLIST' | 'PROVIDER' | 'CLIENT' | 'SUBSCRIPTION' | 'PAYMENT' | 'LEARNING' | 'COMPETITION' | 'AI';
    enabled: boolean;
    channels: Array<'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH'>;
  }>;
  unsubscribedCategories?: string[];
  doNotDisturb?: {
    enabled: boolean;
    startTime?: string;
    endTime?: string;
  };
  contactInfo: {
    email?: string;
    phone?: string;
    whatsapp?: string;
    verified?: {
      email?: boolean;
      phone?: boolean;
      whatsapp?: boolean;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

const notificationPreferenceSchema = new Schema<INotificationPreference>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    preferences: {
      notificationsEnabled: { type: Boolean, default: true },
      emailEnabled: { type: Boolean, default: true },
      smsEnabled: { type: Boolean, default: false },
      whatsappEnabled: { type: Boolean, default: false },
      pushEnabled: { type: Boolean, default: true },
      inAppEnabled: { type: Boolean, default: true },
      frequency: { type: String, enum: ['REAL_TIME', 'HOURLY', 'DAILY', 'WEEKLY', 'NEVER'], default: 'REAL_TIME' },
      quietHours: {
        enabled: { type: Boolean, default: false },
        startTime: { type: String },
        endTime: { type: String },
        timezone: { type: String },
      },
      language: { type: String, default: 'en' },
      timezone: { type: String, default: 'UTC' },
    },
    notificationTypes: [
      {
        type: {
          type: String,
          enum: ['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI'],
          required: true,
        },
        enabled: { type: Boolean, default: true },
        channels: [
          {
            type: String,
            enum: ['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'],
          },
        ],
      },
    ],
    unsubscribedCategories: [{ type: String }],
    doNotDisturb: {
      enabled: { type: Boolean, default: false },
      startTime: { type: String },
      endTime: { type: String },
    },
    contactInfo: {
      email: { type: String },
      phone: { type: String },
      whatsapp: { type: String },
      verified: {
        email: { type: Boolean, default: false },
        phone: { type: Boolean, default: false },
        whatsapp: { type: Boolean, default: false },
      },
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

export default mongoose.model<INotificationPreference>('NotificationPreference', notificationPreferenceSchema, 'notification_preferences');

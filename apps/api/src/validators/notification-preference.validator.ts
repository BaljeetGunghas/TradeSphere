import { z } from 'zod';

export const UpdatePreferencesSchema = z.object({
  preferences: z.object({
    notificationsEnabled: z.boolean().optional(),
    emailEnabled: z.boolean().optional(),
    smsEnabled: z.boolean().optional(),
    whatsappEnabled: z.boolean().optional(),
    pushEnabled: z.boolean().optional(),
    inAppEnabled: z.boolean().optional(),
    frequency: z.enum(['REAL_TIME', 'HOURLY', 'DAILY', 'WEEKLY', 'NEVER']).optional(),
    quietHours: z.object({
      enabled: z.boolean().optional(),
      startTime: z.string().optional(),
      endTime: z.string().optional(),
      timezone: z.string().optional(),
    }).optional(),
    language: z.string().optional(),
    timezone: z.string().optional(),
  }).optional(),
});

export const UpdateNotificationTypesSchema = z.object({
  notificationTypes: z.array(z.object({
    type: z.enum(['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI']),
    enabled: z.boolean(),
    channels: z.array(z.enum(['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'])),
  })).optional(),
});

export const UpdateContactInfoSchema = z.object({
  contactInfo: z.object({
    email: z.string().email().optional(),
    phone: z.string().optional(),
    whatsapp: z.string().optional(),
  }).optional(),
});

export const SetQuietHoursSchema = z.object({
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Start time must be in HH:MM format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'End time must be in HH:MM format'),
  timezone: z.string(),
});

export const ChannelSchema = z.object({
  channel: z.enum(['email', 'sms', 'whatsapp', 'push', 'inApp']),
});

export const CategorySchema = z.object({
  category: z.string().min(1, 'Category is required'),
});

export function validateUpdatePreferences(data: any) {
  return UpdatePreferencesSchema.safeParse(data);
}

export function validateUpdateNotificationTypes(data: any) {
  return UpdateNotificationTypesSchema.safeParse(data);
}

export function validateUpdateContactInfo(data: any) {
  return UpdateContactInfoSchema.safeParse(data);
}

export function validateSetQuietHours(data: any) {
  return SetQuietHoursSchema.safeParse(data);
}

export function validateChannel(data: any) {
  return ChannelSchema.safeParse(data);
}

export function validateCategory(data: any) {
  return CategorySchema.safeParse(data);
}

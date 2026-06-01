import { z } from 'zod';

export const CreateNotificationSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  type: z.enum(['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI']),
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  message: z.string().min(1, 'Message is required').max(1000, 'Message must be 1000 characters or less'),
  channels: z.array(z.enum(['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'])).min(1, 'At least one channel is required'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  data: z.record(z.any()).optional(),
  templateId: z.string().optional(),
  templateVariables: z.record(z.any()).optional(),
});

export const MarkAsReadSchema = z.object({
  ids: z.array(z.string().min(1)).optional(),
});

export const CreateBulkNotificationSchema = z.object({
  userIds: z.array(z.string().min(1)).min(1, 'At least one user ID is required'),
  type: z.enum(['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI']),
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  channels: z.array(z.enum(['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'])).min(1),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
});

export function validateCreateNotification(data: any) {
  return CreateNotificationSchema.safeParse(data);
}

export function validateMarkAsRead(data: any) {
  return MarkAsReadSchema.safeParse(data);
}

export function validateCreateBulkNotification(data: any) {
  return CreateBulkNotificationSchema.safeParse(data);
}

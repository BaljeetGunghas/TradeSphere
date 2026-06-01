import { z } from 'zod';

export const CreateTemplateSchema = z.object({
  code: z.string().min(1, 'Code is required').max(50, 'Code must be 50 characters or less'),
  name: z.string().min(1, 'Name is required').max(200, 'Name must be 200 characters or less'),
  description: z.string().max(500, 'Description must be 500 characters or less').optional(),
  type: z.enum(['SYSTEM', 'TRADE', 'PORTFOLIO', 'WATCHLIST', 'PROVIDER', 'CLIENT', 'SUBSCRIPTION', 'PAYMENT', 'LEARNING', 'COMPETITION', 'AI']),
  channels: z.array(z.enum(['IN_APP', 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH'])).min(1, 'At least one channel is required'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  content: z.object({
    inApp: z.object({
      title: z.string().optional(),
      message: z.string().optional(),
      description: z.string().optional(),
    }).optional(),
    email: z.object({
      subject: z.string().optional(),
      htmlTemplate: z.string().optional(),
      textTemplate: z.string().optional(),
    }).optional(),
    sms: z.object({
      template: z.string().optional(),
    }).optional(),
    whatsapp: z.object({
      template: z.string().optional(),
    }).optional(),
    push: z.object({
      title: z.string().optional(),
      body: z.string().optional(),
      imageUrl: z.string().optional(),
    }).optional(),
  }),
  variables: z.array(z.object({
    name: z.string(),
    type: z.enum(['STRING', 'NUMBER', 'BOOLEAN', 'DATE', 'OBJECT']),
    required: z.boolean().optional(),
    description: z.string().optional(),
  })).optional(),
  tags: z.array(z.string()).optional(),
});

export const UpdateTemplateSchema = z.object({
  name: z.string().max(200).optional(),
  description: z.string().max(500).optional(),
  content: z.object({
    inApp: z.object({
      title: z.string().optional(),
      message: z.string().optional(),
      description: z.string().optional(),
    }).optional(),
    email: z.object({
      subject: z.string().optional(),
      htmlTemplate: z.string().optional(),
      textTemplate: z.string().optional(),
    }).optional(),
    sms: z.object({
      template: z.string().optional(),
    }).optional(),
    whatsapp: z.object({
      template: z.string().optional(),
    }).optional(),
    push: z.object({
      title: z.string().optional(),
      body: z.string().optional(),
      imageUrl: z.string().optional(),
    }).optional(),
  }).optional(),
  variables: z.array(z.object({
    name: z.string(),
    type: z.enum(['STRING', 'NUMBER', 'BOOLEAN', 'DATE', 'OBJECT']),
    required: z.boolean().optional(),
    description: z.string().optional(),
  })).optional(),
  tags: z.array(z.string()).optional(),
});

export function validateCreateTemplate(data: any) {
  return CreateTemplateSchema.safeParse(data);
}

export function validateUpdateTemplate(data: any) {
  return UpdateTemplateSchema.safeParse(data);
}

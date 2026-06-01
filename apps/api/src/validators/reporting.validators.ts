import { z } from 'zod';

export const validateReportTemplate = z.object({
  body: z.object({
    name: z.string().min(1, 'Template name is required').max(255),
    slug: z.string().min(1, 'Slug is required').max(255),
    description: z.string().max(1000).optional(),
    reportType: z.enum([
      'PORTFOLIO',
      'PERFORMANCE',
      'PNL',
      'RISK',
      'CLIENT',
      'PROVIDER',
      'COMPETITION',
      'LEARNING',
      'SUBSCRIPTION',
      'AI_INSIGHTS',
      'AUDIT',
      'CUSTOM',
    ]),
    exportFormats: z.array(z.enum(['PDF', 'CSV', 'XLSX', 'JSON'])).min(1),
    sections: z.array(
      z.object({
        name: z.string(),
        enabled: z.boolean(),
        config: z.record(z.any()).optional(),
      })
    ),
    filters: z
      .array(
        z.object({
          name: z.string(),
          type: z.string(),
          required: z.boolean(),
          default: z.any().optional(),
        })
      )
      .optional(),
    parameters: z.record(z.any()).optional(),
  }),
});

export const validateGenerateReport = z.object({
  body: z.object({
    templateId: z.string().min(1, 'Template ID is required'),
    exportFormat: z.enum(['PDF', 'CSV', 'XLSX', 'JSON']),
    filters: z.record(z.any()).optional(),
    generatedFor: z.string().optional(),
  }),
});

export const validateSchedule = z.object({
  body: z.object({
    templateId: z.string().min(1, 'Template ID is required'),
    name: z.string().min(1, 'Schedule name is required').max(255),
    description: z.string().max(1000).optional(),
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'CUSTOM_CRON']),
    cronExpression: z.string().optional(),
    exportFormat: z.enum(['PDF', 'CSV', 'XLSX', 'JSON']),
    recipients: z.array(z.string().email()).min(1, 'At least one recipient is required'),
    deliveryMethod: z.enum(['EMAIL', 'STORAGE', 'BOTH']).optional(),
    emailSubject: z.string().max(255).optional(),
    emailBody: z.string().optional(),
    filters: z.record(z.any()).optional(),
    scheduledFor: z.string().optional(),
  }),
});

export const validateUpdateTemplate = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().max(1000).optional(),
    exportFormats: z.array(z.enum(['PDF', 'CSV', 'XLSX', 'JSON'])).optional(),
    sections: z
      .array(
        z.object({
          name: z.string(),
          enabled: z.boolean(),
          config: z.record(z.any()).optional(),
        })
      )
      .optional(),
    filters: z
      .array(
        z.object({
          name: z.string(),
          type: z.string(),
          required: z.boolean(),
          default: z.any().optional(),
        })
      )
      .optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  }),
});

export const validateUpdateSchedule = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().max(1000).optional(),
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'CUSTOM_CRON']).optional(),
    cronExpression: z.string().optional(),
    exportFormat: z.enum(['PDF', 'CSV', 'XLSX', 'JSON']).optional(),
    recipients: z.array(z.string().email()).optional(),
    deliveryMethod: z.enum(['EMAIL', 'STORAGE', 'BOTH']).optional(),
    emailSubject: z.string().max(255).optional(),
    emailBody: z.string().optional(),
    filters: z.record(z.any()).optional(),
  }),
});

export const validateToggleSchedule = z.object({
  body: z.object({
    isActive: z.boolean(),
  }),
});

export const validateShareReport = z.object({
  body: z.object({
    userId: z.string().min(1, 'User ID is required'),
  }),
});

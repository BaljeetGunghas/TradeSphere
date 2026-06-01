import { z } from 'zod';

export const CreateProviderSchema = z.object({
  userId: z
    .string()
    .min(1, 'User ID is required'),
  businessName: z
    .string()
    .min(2, 'Business name must be at least 2 characters')
    .max(200, 'Business name must not exceed 200 characters'),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(100, 'Display name must not exceed 100 characters'),
  experienceYears: z
    .number()
    .min(0, 'Experience years must be 0 or more')
    .max(100, 'Experience years must not exceed 100'),
  specializations: z
    .array(z.string())
    .optional(),
  bio: z
    .string()
    .max(1000, 'Bio must not exceed 1000 characters')
    .optional(),
  website: z
    .string()
    .url('Invalid website URL')
    .optional(),
  subscriptionPlan: z
    .enum(['BASIC', 'PREMIUM', 'ENTERPRISE'])
    .optional(),
  clientLimit: z
    .number()
    .min(1, 'Client limit must be at least 1')
    .optional(),
  commissionType: z
    .enum(['PERCENTAGE', 'FIXED'])
    .optional(),
  commissionValue: z
    .number()
    .min(0, 'Commission value must be 0 or more')
    .optional(),
});

export const UpdateProviderSchema = z.object({
  businessName: z
    .string()
    .min(2, 'Business name must be at least 2 characters')
    .max(200, 'Business name must not exceed 200 characters')
    .optional(),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(100, 'Display name must not exceed 100 characters')
    .optional(),
  experienceYears: z
    .number()
    .min(0, 'Experience years must be 0 or more')
    .optional(),
  specializations: z
    .array(z.string())
    .optional(),
  bio: z
    .string()
    .max(1000, 'Bio must not exceed 1000 characters')
    .optional(),
  profileImage: z
    .string()
    .url('Invalid profile image URL')
    .optional(),
  website: z
    .string()
    .url('Invalid website URL')
    .optional(),
  socialLinks: z
    .object({
      linkedin: z.string().optional(),
      twitter: z.string().optional(),
      instagram: z.string().optional(),
      facebook: z.string().optional(),
    })
    .optional(),
  certifications: z
    .array(z.string())
    .optional(),
  languages: z
    .array(z.string())
    .optional(),
});

export const UpdateStatusSchema = z.object({
  status: z
    .enum(['ACTIVE', 'INACTIVE', 'SUSPENDED'])
    .refine(s => s !== undefined, 'Status is required'),
});

export const VerifyProviderSchema = z.object({
  status: z
    .enum(['PENDING', 'VERIFIED', 'REJECTED'])
    .refine(s => s !== undefined, 'Verification status is required'),
});

export const UpdateKycSchema = z.object({
  status: z
    .enum(['PENDING', 'APPROVED', 'REJECTED', 'RESUBMIT'])
    .refine(s => s !== undefined, 'KYC status is required'),
});

export const UpdateSettingsSchema = z.object({
  autoTradeAllocation: z.boolean().optional(),
  maxAllocationPercentage: z
    .number()
    .min(0, 'Max allocation percentage must be 0 or more')
    .max(100, 'Max allocation percentage must not exceed 100')
    .optional(),
  minimumCapital: z
    .number()
    .min(0, 'Minimum capital must be 0 or more')
    .optional(),
  tradingStartTime: z.string().optional(),
  tradingEndTime: z.string().optional(),
  holidays: z.array(z.string()).optional(),
  maxLossPercentage: z
    .number()
    .min(0, 'Max loss percentage must be 0 or more')
    .max(100, 'Max loss percentage must not exceed 100')
    .optional(),
});

export type CreateProviderInput = z.infer<typeof CreateProviderSchema>;
export type UpdateProviderInput = z.infer<typeof UpdateProviderSchema>;
export type UpdateStatusInput = z.infer<typeof UpdateStatusSchema>;
export type VerifyProviderInput = z.infer<typeof VerifyProviderSchema>;
export type UpdateKycInput = z.infer<typeof UpdateKycSchema>;
export type UpdateSettingsInput = z.infer<typeof UpdateSettingsSchema>;

export function validateCreateProvider(data: any) {
  return CreateProviderSchema.safeParse(data);
}

export function validateUpdateProvider(data: any) {
  return UpdateProviderSchema.safeParse(data);
}

export function validateUpdateStatus(data: any) {
  return UpdateStatusSchema.safeParse(data);
}

export function validateVerifyProvider(data: any) {
  return VerifyProviderSchema.safeParse(data);
}

export function validateUpdateKyc(data: any) {
  return UpdateKycSchema.safeParse(data);
}

export function validateUpdateSettings(data: any) {
  return UpdateSettingsSchema.safeParse(data);
}

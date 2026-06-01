import { z } from 'zod';

export const CreateClientSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  riskProfile: z.enum(['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE']),
  investmentExperience: z.enum(['BEGINNER', 'INTERMEDIATE', 'EXPERT']),
  tradingExperience: z.number().min(0, 'Trading experience must be 0 or more'),
  providerId: z.string().optional(),
  subscriptionId: z.string().optional(),
  defaultCapital: z.number().min(0, 'Default capital must be 0 or more').optional(),
});

export const UpdateClientSchema = z.object({
  riskProfile: z.enum(['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE']).optional(),
  investmentExperience: z.enum(['BEGINNER', 'INTERMEDIATE', 'EXPERT']).optional(),
  investmentGoals: z.array(z.string()).optional(),
  tradingExperience: z.number().min(0).optional(),
  preferredSegments: z.array(z.string()).optional(),
  preferredInstruments: z.array(z.string()).optional(),
});

export const UpdateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED']),
});

export const VerifyClientSchema = z.object({
  status: z.enum(['PENDING', 'VERIFIED', 'REJECTED']),
});

export const UpdateKycSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'RESUBMIT']),
});

export const UpdateRiskProfileSchema = z.object({
  riskProfile: z.enum(['CONSERVATIVE', 'MODERATE', 'AGGRESSIVE']),
});

export const UpdatePreferencesSchema = z.object({
  language: z.string().optional(),
  timezone: z.string().optional(),
  reportFrequency: z.string().optional(),
  autoReinvest: z.boolean().optional(),
  riskLimit: z.number().optional(),
  maxTradeSize: z.number().optional(),
  notificationsEnabled: z.boolean().optional(),
  emailNotifications: z.boolean().optional(),
});

export function validateCreateClient(data: any) {
  return CreateClientSchema.safeParse(data);
}

export function validateUpdateClient(data: any) {
  return UpdateClientSchema.safeParse(data);
}

export function validateUpdateStatus(data: any) {
  return UpdateStatusSchema.safeParse(data);
}

export function validateVerifyClient(data: any) {
  return VerifyClientSchema.safeParse(data);
}

export function validateUpdateKyc(data: any) {
  return UpdateKycSchema.safeParse(data);
}

export function validateUpdateRiskProfile(data: any) {
  return UpdateRiskProfileSchema.safeParse(data);
}

export function validateUpdatePreferences(data: any) {
  return UpdatePreferencesSchema.safeParse(data);
}

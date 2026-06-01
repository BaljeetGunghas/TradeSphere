import { z } from 'zod';

export const AssignClientSchema = z.object({
  providerId: z.string().min(1, 'Provider ID is required'),
  clientId: z.string().min(1, 'Client ID is required'),
  commissionType: z.enum(['PERCENTAGE', 'FIXED', 'HYBRID']).optional(),
  commissionRate: z.number().min(0).max(100).optional(),
  commissionFixed: z.number().min(0).optional(),
  maxCommissionCap: z.number().min(0).optional(),
  performanceFee: z.number().min(0).optional(),
  performanceFeeThreshold: z.number().min(0).optional(),
});

export const UpdateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED']),
});

export const UpdateCommissionSchema = z.object({
  commissionType: z.enum(['PERCENTAGE', 'FIXED', 'HYBRID']).optional(),
  commissionRate: z.number().min(0).max(100).optional(),
  commissionFixed: z.number().min(0).optional(),
  maxCommissionCap: z.number().min(0).optional(),
});

export const RecordTransactionSchema = z.object({
  tradeSize: z.number().min(0, 'Trade size must be positive'),
  commission: z.number().min(0, 'Commission must be non-negative'),
});

export const UpdatePreferencesSchema = z.object({
  communicationPreference: z.string().optional(),
  reportingFrequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']).optional(),
  autoRenew: z.boolean().optional(),
});

export const BulkAssignSchema = z.object({
  providerId: z.string().min(1, 'Provider ID is required'),
  clientIds: z.array(z.string().min(1)).min(1, 'At least one client ID is required'),
});

export function validateAssignClient(data: any) {
  return AssignClientSchema.safeParse(data);
}

export function validateUpdateStatus(data: any) {
  return UpdateStatusSchema.safeParse(data);
}

export function validateUpdateCommission(data: any) {
  return UpdateCommissionSchema.safeParse(data);
}

export function validateRecordTransaction(data: any) {
  return RecordTransactionSchema.safeParse(data);
}

export function validateUpdatePreferences(data: any) {
  return UpdatePreferencesSchema.safeParse(data);
}

export function validateBulkAssign(data: any) {
  return BulkAssignSchema.safeParse(data);
}

import { z } from 'zod';

export const CreateSubscriptionSchema = z.object({
  clientId: z.string().min(1, 'Client ID is required'),
  providerId: z.string().min(1, 'Provider ID is required'),
  plan: z.enum(['BASIC', 'STANDARD', 'PREMIUM', 'ENTERPRISE']),
  billingCycle: z.enum(['MONTHLY', 'QUARTERLY', 'ANNUAL']),
  paymentMethod: z.enum(['CARD', 'BANK_TRANSFER', 'UPI', 'WALLET']),
  autoRenew: z.boolean().optional(),
});

export const UpdateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'PAUSED', 'CANCELLED', 'EXPIRED']),
});

export const RecordPaymentSchema = z.object({
  amount: z.number().min(0, 'Amount must be positive'),
  transactionId: z.string().min(1, 'Transaction ID is required'),
});

export const UpdateUsageSchema = z.object({
  tradesUsed: z.number().min(0, 'Trades used must be non-negative'),
  portfolioValueUsed: z.number().min(0, 'Portfolio value used must be non-negative'),
});

export const CancelSubscriptionSchema = z.object({
  reason: z.string().optional(),
});

export const UpgradePlanSchema = z.object({
  newPlan: z.enum(['STANDARD', 'PREMIUM', 'ENTERPRISE']),
});

export const DowngradePlanSchema = z.object({
  newPlan: z.enum(['BASIC', 'STANDARD', 'PREMIUM']),
});

export function validateCreateSubscription(data: any) {
  return CreateSubscriptionSchema.safeParse(data);
}

export function validateUpdateStatus(data: any) {
  return UpdateStatusSchema.safeParse(data);
}

export function validateRecordPayment(data: any) {
  return RecordPaymentSchema.safeParse(data);
}

export function validateUpdateUsage(data: any) {
  return UpdateUsageSchema.safeParse(data);
}

export function validateCancelSubscription(data: any) {
  return CancelSubscriptionSchema.safeParse(data);
}

export function validateUpgradePlan(data: any) {
  return UpgradePlanSchema.safeParse(data);
}

export function validateDowngradePlan(data: any) {
  return DowngradePlanSchema.safeParse(data);
}

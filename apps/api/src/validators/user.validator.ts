import { z } from 'zod';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const NAME_REGEX = /^[a-zA-Z\s'-]{2,50}$/;

export const CreateUserSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .regex(EMAIL_REGEX, 'Invalid email format'),
  phone: z
    .string()
    .regex(PHONE_REGEX, 'Phone must be 10 digits'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase, number, and special character'),
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .regex(NAME_REGEX, 'First name contains invalid characters'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .regex(NAME_REGEX, 'Last name contains invalid characters'),
  role: z
    .enum(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT', 'SUPPORT', 'SUB_ADMIN']),
  tenantId: z
    .string()
    .optional(),
});

export const UpdateUserSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .regex(EMAIL_REGEX, 'Invalid email format')
    .optional(),
  phone: z
    .string()
    .regex(PHONE_REGEX, 'Phone must be 10 digits')
    .optional(),
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .regex(NAME_REGEX, 'First name contains invalid characters')
    .optional(),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .regex(NAME_REGEX, 'Last name contains invalid characters')
    .optional(),
  status: z
    .enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'DELETED'])
    .optional(),
});

export const UpdateProfileSchema = z.object({
  avatar: z.string().url('Invalid avatar URL').optional(),
  bio: z.string().max(500, 'Bio must not exceed 500 characters').optional(),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(['M', 'F', 'O']).optional(),
  address: z.string().max(255).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  pincode: z.string().regex(/^[0-9]{6}$/, 'Pincode must be 6 digits').optional(),
  country: z.string().max(100).optional(),
  panCard: z
    .string()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format')
    .optional(),
  aadhaar: z
    .string()
    .regex(/^[0-9]{12}$/, 'Aadhaar must be 12 digits')
    .optional(),
});

export const UpdateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'DELETED']),
});

export const AssignRoleSchema = z.object({
  roleCode: z
    .string()
    .min(3, 'Role code must be at least 3 characters'),
});

export const BulkOperationSchema = z.object({
  userIds: z
    .array(z.string())
    .min(1, 'At least one user ID is required')
    .max(1000, 'Maximum 1000 users at a time'),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type UpdateStatusInput = z.infer<typeof UpdateStatusSchema>;
export type AssignRoleInput = z.infer<typeof AssignRoleSchema>;
export type BulkOperationInput = z.infer<typeof BulkOperationSchema>;

export function validateCreateUser(data: any) {
  return CreateUserSchema.safeParse(data);
}

export function validateUpdateUser(data: any) {
  return UpdateUserSchema.safeParse(data);
}

export function validateUpdateProfile(data: any) {
  return UpdateProfileSchema.safeParse(data);
}

export function validateUpdateStatus(data: any) {
  return UpdateStatusSchema.safeParse(data);
}

export function validateAssignRole(data: any) {
  return AssignRoleSchema.safeParse(data);
}

export function validateBulkOperation(data: any) {
  return BulkOperationSchema.safeParse(data);
}

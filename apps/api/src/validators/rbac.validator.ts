import { z } from 'zod';

export const CreateRoleSchema = z.object({
  code: z
    .string()
    .min(3, 'Role code must be at least 3 characters')
    .max(50, 'Role code must not exceed 50 characters')
    .regex(/^[A-Z_]+$/, 'Role code must contain only uppercase letters and underscores'),
  name: z
    .string()
    .min(2, 'Role name must be at least 2 characters')
    .max(100, 'Role name must not exceed 100 characters'),
  description: z
    .string()
    .max(500, 'Description must not exceed 500 characters')
    .optional(),
  permissions: z
    .array(z.string())
    .optional(),
});

export const UpdateRoleSchema = z.object({
  name: z
    .string()
    .min(2, 'Role name must be at least 2 characters')
    .max(100, 'Role name must not exceed 100 characters')
    .optional(),
  description: z
    .string()
    .max(500, 'Description must not exceed 500 characters')
    .optional(),
});

export const AssignRoleSchema = z.object({
  roleCode: z
    .string()
    .min(3, 'Role code must be at least 3 characters')
    .max(50, 'Role code must not exceed 50 characters'),
});

export const CheckPermissionSchema = z.object({
  permissionCode: z
    .string()
    .min(3, 'Permission code must be at least 3 characters'),
});

export const CheckMultiplePermissionsSchema = z.object({
  permissionCodes: z
    .array(z.string())
    .min(1, 'At least one permission code is required'),
  requireAll: z
    .boolean()
    .optional()
    .default(false),
});

export const GrantPermissionSchema = z.object({
  permissionCode: z
    .string()
    .min(3, 'Permission code must be at least 3 characters'),
});

export const CreatePermissionSchema = z.object({
  code: z
    .string()
    .min(3, 'Permission code must be at least 3 characters')
    .max(50, 'Permission code must not exceed 50 characters')
    .regex(/^[A-Z_]+$/, 'Permission code must contain only uppercase letters and underscores'),
  name: z
    .string()
    .min(2, 'Permission name must be at least 2 characters')
    .max(100, 'Permission name must not exceed 100 characters'),
  description: z
    .string()
    .max(500, 'Description must not exceed 500 characters')
    .optional(),
  category: z
    .enum(['USER', 'PROVIDER', 'CLIENT', 'TRADING', 'REPORT', 'SETTINGS', 'SYSTEM']),
  action: z
    .enum(['CREATE', 'READ', 'UPDATE', 'DELETE', 'EXPORT']),
  resource: z
    .string()
    .min(1, 'Resource is required')
    .max(50, 'Resource must not exceed 50 characters'),
});

export type CreateRoleInput = z.infer<typeof CreateRoleSchema>;
export type UpdateRoleInput = z.infer<typeof UpdateRoleSchema>;
export type AssignRoleInput = z.infer<typeof AssignRoleSchema>;
export type CheckPermissionInput = z.infer<typeof CheckPermissionSchema>;
export type CheckMultiplePermissionsInput = z.infer<typeof CheckMultiplePermissionsSchema>;

export function validateCreateRole(data: any) {
  return CreateRoleSchema.safeParse(data);
}

export function validateUpdateRole(data: any) {
  return UpdateRoleSchema.safeParse(data);
}

export function validateAssignRole(data: any) {
  return AssignRoleSchema.safeParse(data);
}

export function validateCheckPermission(data: any) {
  return CheckPermissionSchema.safeParse(data);
}

export function validateCheckMultiplePermissions(data: any) {
  return CheckMultiplePermissionsSchema.safeParse(data);
}

export function validateGrantPermission(data: any) {
  return GrantPermissionSchema.safeParse(data);
}

export function validateCreatePermission(data: any) {
  return CreatePermissionSchema.safeParse(data);
}

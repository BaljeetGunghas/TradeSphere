/**
 * Validation Utilities
 */

import { z } from 'zod';
import type { AppError } from '@repo/types';

/**
 * Email validation regex
 */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Phone validation regex (10 digit Indian number)
 */
export const PHONE_REGEX = /^[0-9]{10}$/;

/**
 * UUID v4 validation regex
 */
export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Password validation regex (min 8 chars, uppercase, lowercase, number, special)
 */
export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

/**
 * Validate email
 */
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

/**
 * Validate phone
 */
export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone);
}

/**
 * Validate UUID
 */
export function isValidUUID(uuid: string): boolean {
  return UUID_REGEX.test(uuid);
}

/**
 * Validate password strength
 */
export function isStrongPassword(password: string): boolean {
  return PASSWORD_REGEX.test(password);
}

/**
 * Validate MongoDB ObjectId
 */
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-f]{24}$/i.test(id);
}

/**
 * Validate URL
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate positive number
 */
export function isPositiveNumber(value: any): boolean {
  const num = Number(value);
  return !isNaN(num) && num > 0;
}

/**
 * Validate percentage (0-100)
 */
export function isValidPercentage(value: any): boolean {
  const num = Number(value);
  return !isNaN(num) && num >= 0 && num <= 100;
}

/**
 * Create Zod validation error
 */
export function createValidationError(message: string): AppError {
  const error = new Error(message) as AppError;
  error.code = 'VALIDATION_ERROR';
  error.statusCode = 400;
  return error;
}

/**
 * Parse Zod error
 */
export function parseZodError(error: z.ZodError): Record<string, string> {
  return error.errors.reduce(
    (acc, issue) => {
      const path = issue.path.join('.');
      acc[path] = issue.message;
      return acc;
    },
    {} as Record<string, string>
  );
}

/**
 * Validate with Zod schema
 */
export async function validateWithSchema<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): Promise<T> {
  return schema.parseAsync(data);
}

/**
 * Safe validate with Zod schema
 */
export function safeValidateWithSchema<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: boolean; data?: T; errors?: Record<string, string> } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: parseZodError(result.error) };
}

/**
 * Common Zod schemas
 */
export const Schemas = {
  uuid: z.string().uuid(),
  email: z.string().email(),
  phone: z.string().regex(PHONE_REGEX, 'Invalid phone number'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/\d/, 'Password must contain a digit')
    .regex(/[@$!%*?&]/, 'Password must contain a special character'),
  objectId: z.string().regex(/^[0-9a-f]{24}$/i, 'Invalid ObjectId'),
  url: z.string().url(),
  percentage: z.number().min(0).max(100),
  positiveNumber: z.number().positive(),
};

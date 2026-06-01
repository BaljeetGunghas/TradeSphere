/**
 * Authentication Validators
 * Zod schemas for request validation
 */

import { z } from 'zod';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const NAME_REGEX = /^[a-zA-Z\s'-]{2,50}$/;

export const SignupSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .min(5, 'Email must be at least 5 characters')
    .max(100, 'Email must not exceed 100 characters')
    .regex(EMAIL_REGEX, 'Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase, number, and special character'),
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must not exceed 50 characters')
    .regex(NAME_REGEX, 'First name contains invalid characters'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must not exceed 50 characters')
    .regex(NAME_REGEX, 'Last name contains invalid characters'),
  phone: z
    .string()
    .regex(PHONE_REGEX, 'Phone must be 10 digits'),
  role: z
    .enum(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT', 'SUPPORT', 'SUB_ADMIN'])
    .optional()
    .default('CLIENT'),
});

export const LoginSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .regex(EMAIL_REGEX, 'Invalid email format'),
  password: z
    .string()
    .min(1, 'Password is required'),
  deviceId: z
    .string()
    .optional(),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z
    .string()
    .min(1, 'Refresh token is required'),
});

export const VerifyEmailSchema = z.object({
  token: z
    .string()
    .min(1, 'Verification token is required'),
});

export const RequestPasswordResetSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .regex(EMAIL_REGEX, 'Invalid email format'),
});

export const ResetPasswordSchema = z.object({
  token: z
    .string()
    .min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase, number, and special character'),
  confirmPassword: z
    .string()
    .min(1, 'Password confirmation is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const ChangePasswordSchema = z.object({
  oldPassword: z
    .string()
    .min(1, 'Old password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'New password must not exceed 128 characters')
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase, number, and special character'),
  confirmPassword: z
    .string()
    .min(1, 'Password confirmation is required'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
}).refine((data) => data.oldPassword !== data.newPassword, {
  message: 'New password must be different from old password',
  path: ['newPassword'],
});

export const LogoutSchema = z.object({
  refreshToken: z
    .string()
    .optional(),
});

export const SendOTPSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Email or phone is required'),
  type: z
    .enum(['email', 'phone'])
    .default('email'),
});

export const VerifyOTPSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Email or phone is required'),
  otp: z
    .string()
    .regex(/^[0-9]{6}$/, 'OTP must be 6 digits'),
});

export const EnableTwoFactorSchema = z.object({
  password: z
    .string()
    .min(1, 'Password is required'),
});

export const VerifyTwoFactorSchema = z.object({
  code: z
    .string()
    .regex(/^[0-9]{6}$/, 'Code must be 6 digits'),
  password: z
    .string()
    .min(1, 'Password is required'),
});

export const DisableTwoFactorSchema = z.object({
  password: z
    .string()
    .min(1, 'Password is required'),
  code: z
    .string()
    .regex(/^[0-9]{6}$/, 'Code must be 6 digits'),
});

export type SignupInput = z.infer<typeof SignupSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RefreshTokenInput = z.infer<typeof RefreshTokenSchema>;
export type VerifyEmailInput = z.infer<typeof VerifyEmailSchema>;
export type RequestPasswordResetInput = z.infer<typeof RequestPasswordResetSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
export type LogoutInput = z.infer<typeof LogoutSchema>;
export type SendOTPInput = z.infer<typeof SendOTPSchema>;
export type VerifyOTPInput = z.infer<typeof VerifyOTPSchema>;

export function validateSignup(data: any) {
  return SignupSchema.safeParse(data);
}

export function validateLogin(data: any) {
  return LoginSchema.safeParse(data);
}

export function validateRefreshToken(data: any) {
  return RefreshTokenSchema.safeParse(data);
}

export function validateVerifyEmail(data: any) {
  return VerifyEmailSchema.safeParse(data);
}

export function validateRequestPasswordReset(data: any) {
  return RequestPasswordResetSchema.safeParse(data);
}

export function validateResetPassword(data: any) {
  return ResetPasswordSchema.safeParse(data);
}

export function validateChangePassword(data: any) {
  return ChangePasswordSchema.safeParse(data);
}

export function validateLogout(data: any) {
  return LogoutSchema.safeParse(data);
}

export function validateSendOTP(data: any) {
  return SendOTPSchema.safeParse(data);
}

export function validateVerifyOTP(data: any) {
  return VerifyOTPSchema.safeParse(data);
}

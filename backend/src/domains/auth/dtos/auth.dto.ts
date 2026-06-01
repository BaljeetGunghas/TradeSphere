/**
 * AUTH DTOs
 * Data Transfer Objects for authentication endpoints
 */

import { z } from 'zod';

// ============================================================================
// SIGNUP DTO
// ============================================================================

export const SignupSchema = z.object({
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[a-z]/, 'Password must contain lowercase letter')
    .regex(/[0-9]/, 'Password must contain number')
    .regex(/[!@#$%^&*]/, 'Password must contain special character'),
  phone: z.string().regex(/^[0-9]{10}$/),
  referralCode: z.string().optional(),
});

export type SignupDTO = z.infer<typeof SignupSchema>;

// ============================================================================
// LOGIN DTO
// ============================================================================

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional(),
  deviceInfo: z.object({
    deviceId: z.string(),
    deviceName: z.string(),
    deviceType: z.enum(['WEB', 'MOBILE', 'TABLET', 'DESKTOP']),
    osName: z.string(),
    osVersion: z.string(),
    browserName: z.string(),
    browserVersion: z.string(),
    ipAddress: z.string(),
  }),
});

export type LoginDTO = z.infer<typeof LoginSchema>;

// ============================================================================
// REFRESH TOKEN DTO
// ============================================================================

export const RefreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export type RefreshTokenDTO = z.infer<typeof RefreshTokenSchema>;

// ============================================================================
// VERIFY OTP DTO
// ============================================================================

export const VerifyOTPSchema = z.object({
  email: z.string().email(),
  otp: z.string().regex(/^[0-9]{6}$/),
  type: z.enum(['EMAIL', 'PHONE', 'LOGIN']),
});

export type VerifyOTPDTO = z.infer<typeof VerifyOTPSchema>;

// ============================================================================
// FORGOT PASSWORD DTO
// ============================================================================

export const ForgotPasswordSchema = z.object({
  email: z.string().email(),
});

export type ForgotPasswordDTO = z.infer<typeof ForgotPasswordSchema>;

// ============================================================================
// RESET PASSWORD DTO
// ============================================================================

export const ResetPasswordSchema = z.object({
  email: z.string().email(),
  token: z.string(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[a-z]/, 'Password must contain lowercase letter')
    .regex(/[0-9]/, 'Password must contain number')
    .regex(/[!@#$%^&*]/, 'Password must contain special character'),
});

export type ResetPasswordDTO = z.infer<typeof ResetPasswordSchema>;

// ============================================================================
// CHANGE PASSWORD DTO
// ============================================================================

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[a-z]/, 'Password must contain lowercase letter')
    .regex(/[0-9]/, 'Password must contain number')
    .regex(/[!@#$%^&*]/, 'Password must contain special character'),
});

export type ChangePasswordDTO = z.infer<typeof ChangePasswordSchema>;

// ============================================================================
// ENABLE 2FA DTO
// ============================================================================

export const Enable2FASchema = z.object({
  password: z.string().min(1),
});

export type Enable2FADTO = z.infer<typeof Enable2FASchema>;

// ============================================================================
// VERIFY 2FA DTO
// ============================================================================

export const Verify2FASchema = z.object({
  token: z.string().regex(/^[0-9]{6}$/),
});

export type Verify2FADTO = z.infer<typeof Verify2FASchema>;

// ============================================================================
// LOGOUT DTO
// ============================================================================

export const LogoutSchema = z.object({
  allDevices: z.boolean().optional(),
});

export type LogoutDTO = z.infer<typeof LogoutSchema>;

// ============================================================================
// SEND OTP DTO
// ============================================================================

export const SendOTPSchema = z.object({
  identifier: z.string(), // email or phone
  type: z.enum(['EMAIL', 'PHONE']),
  purpose: z.enum(['VERIFICATION', 'PASSWORD_RESET', 'LOGIN']),
});

export type SendOTPDTO = z.infer<typeof SendOTPSchema>;

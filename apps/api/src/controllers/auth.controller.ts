/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 */

import type { Request, Response } from 'express';
import AuthService from '../services/auth.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('AuthController');

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async signup(req: Request, res: Response): Promise<void> {
    try {
      const { email, phone, password, firstName, lastName, role } = req.body;

      const result = await this.authService.signup(
        email,
        phone,
        password,
        firstName,
        lastName,
        role
      );

      res.status(201).json(
        createSuccessResponse(
          {
            user: result.user,
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            expiresIn: result.tokens.accessTokenExpiresAt,
          },
          'User signed up successfully'
        )
      );
    } catch (error) {
      logger.error('Signup error', error);
      const appError = error instanceof AppError ? error : new AppError('SIGNUP_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip || '';
      const userAgent = req.get('user-agent') || '';
      const deviceId = req.body.deviceId || req.headers['x-device-id'] || '';

      const result = await this.authService.login(
        email,
        password,
        ipAddress,
        userAgent,
        deviceId
      );

      res.status(200).json(
        createSuccessResponse(
          {
            user: result.user,
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            expiresIn: result.tokens.accessTokenExpiresAt,
          },
          'Login successful'
        )
      );
    } catch (error) {
      logger.error('Login error', error);
      const appError = error instanceof AppError ? error : new AppError('LOGIN_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;
      const { refreshToken } = req.body;

      if (!userId || !refreshToken) {
        throw new AppError('MISSING_DATA', 'User ID and refresh token are required', 400);
      }

      await this.authService.logout(userId, refreshToken);

      res.status(200).json(createSuccessResponse({}, 'Logged out successfully'));
    } catch (error) {
      logger.error('Logout error', error);
      const appError = error instanceof AppError ? error : new AppError('LOGOUT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async logoutAllDevices(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('MISSING_DATA', 'User ID is required', 400);
      }

      await this.authService.logoutAllDevices(userId);

      res.status(200).json(createSuccessResponse({}, 'Logged out from all devices'));
    } catch (error) {
      logger.error('Logout all devices error', error);
      const appError = error instanceof AppError ? error : new AppError('LOGOUT_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError('MISSING_DATA', 'Refresh token is required', 400);
      }

      const tokens = await this.authService.refreshToken(refreshToken);

      res.status(200).json(
        createSuccessResponse(
          {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            expiresIn: tokens.accessTokenExpiresAt,
          },
          'Token refreshed successfully'
        )
      );
    } catch (error) {
      logger.error('Refresh token error', error);
      const appError = error instanceof AppError ? error : new AppError('REFRESH_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.body;

      if (!token) {
        throw new AppError('MISSING_DATA', 'Verification token is required', 400);
      }

      const user = await this.authService.verifyEmail(token);

      res.status(200).json(createSuccessResponse({ user }, 'Email verified successfully'));
    } catch (error) {
      logger.error('Verify email error', error);
      const appError = error instanceof AppError ? error : new AppError('VERIFICATION_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        throw new AppError('MISSING_DATA', 'Email is required', 400);
      }

      const resetToken = await this.authService.requestPasswordReset(email);

      res.status(200).json(
        createSuccessResponse(
          { resetToken },
          'Password reset instructions sent to your email'
        )
      );
    } catch (error) {
      logger.error('Request password reset error', error);
      const appError = error instanceof AppError ? error : new AppError('RESET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        throw new AppError('MISSING_DATA', 'Token and new password are required', 400);
      }

      await this.authService.resetPassword(token, password);

      res.status(200).json(createSuccessResponse({}, 'Password reset successfully'));
    } catch (error) {
      logger.error('Reset password error', error);
      const appError = error instanceof AppError ? error : new AppError('RESET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;
      const { oldPassword, newPassword } = req.body;

      if (!userId || !oldPassword || !newPassword) {
        throw new AppError('MISSING_DATA', 'User ID, old password, and new password are required', 400);
      }

      await this.authService.changePassword(userId, oldPassword, newPassword);

      res.status(200).json(createSuccessResponse({}, 'Password changed successfully'));
    } catch (error) {
      logger.error('Change password error', error);
      const appError = error instanceof AppError ? error : new AppError('CHANGE_PASSWORD_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default AuthController;

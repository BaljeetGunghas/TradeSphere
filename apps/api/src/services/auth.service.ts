/**
 * Authentication Service
 * Core authentication business logic
 */

import { v4 as uuidv4 } from 'uuid';
import type { IUser } from '../database/models/User.model.js';
import UserRepository from '../database/repositories/UserRepository.js';
import SessionRepository from '../database/repositories/SessionRepository.js';
import { JWTService, type TokenPair } from '../utils/jwt.js';
import { EncryptionService } from '../utils/encryption.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';
import type { JWTPayload } from '@repo/types';

const logger = createLogger('AuthService');

export class AuthService {
  private userRepository: UserRepository;
  private sessionRepository: SessionRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.sessionRepository = new SessionRepository();
  }

  async signup(
    email: string,
    phone: string,
    password: string,
    firstName: string,
    lastName: string,
    role: string = 'CLIENT'
  ): Promise<{ user: any; tokens: TokenPair }> {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(email);
      if (existingUser) {
        throw new AppError('USER_ALREADY_EXISTS', 'User with this email already exists', 409, {
          field: 'email',
        });
      }

      const existingPhone = await this.userRepository.findByPhone(phone);
      if (existingPhone) {
        throw new AppError('PHONE_ALREADY_EXISTS', 'User with this phone already exists', 409, {
          field: 'phone',
        });
      }

      // Create new user
      const user = await this.userRepository.create({
        uuid: uuidv4(),
        email: email.toLowerCase(),
        phone,
        password,
        firstName,
        lastName,
        role: role as any,
        emailVerificationToken: EncryptionService.generateSecureToken(),
        emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      // Generate tokens
      const tokens = this.generateTokens(user);

      logger.info(`User signed up: ${user.email}`);

      return {
        user: this.sanitizeUser(user),
        tokens,
      };
    } catch (error) {
      logger.error('Signup error', error);
      throw error;
    }
  }

  async login(
    email: string,
    password: string,
    ipAddress: string,
    userAgent: string,
    deviceId: string
  ): Promise<{ user: any; tokens: TokenPair }> {
    try {
      // Find user with password
      const user = await this.userRepository.findByEmailWithPassword(email);
      if (!user) {
        throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
      }

      // Check if user is locked
      if (user.isLocked()) {
        throw new AppError('ACCOUNT_LOCKED', 'Account is temporarily locked. Try again later', 429);
      }

      // Check if user is active
      if (user.status !== 'ACTIVE') {
        throw new AppError('ACCOUNT_INACTIVE', 'Account is not active', 403, {
          status: user.status,
        });
      }

      // Verify password
      const passwordMatch = await user.comparePassword(password);
      if (!passwordMatch) {
        await this.userRepository.incrementLoginAttempts(email);
        throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
      }

      // Reset login attempts
      await this.userRepository.resetLoginAttempts(email);

      // Update last login
      await this.userRepository.updateLastLogin(user._id.toString(), ipAddress);

      // Generate tokens
      const tokens = JWTService.generateTokenPair(this.buildJWTPayload(user));

      // Store session
      await this.sessionRepository.create({
        userId: user._id.toString(),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        accessTokenExpiresAt: tokens.accessTokenExpiresAt,
        refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
        ipAddress,
        userAgent,
        deviceId,
        deviceName: userAgent.substring(0, 100),
        isActive: true,
      });

      logger.info(`User logged in: ${user.email}`);

      return {
        user: this.sanitizeUser(user),
        tokens,
      };
    } catch (error) {
      logger.error('Login error', error);
      throw error;
    }
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    try {
      const session = await this.sessionRepository.findByRefreshToken(refreshToken);
      if (session) {
        await this.sessionRepository.revokeSession(session._id.toString());
      }

      logger.info(`User logged out: ${userId}`);
    } catch (error) {
      logger.error('Logout error', error);
      throw error;
    }
  }

  async logoutAllDevices(userId: string): Promise<void> {
    try {
      await this.sessionRepository.revokeSessionsByUserId(userId);
      logger.info(`User logged out from all devices: ${userId}`);
    } catch (error) {
      logger.error('Logout all devices error', error);
      throw error;
    }
  }

  async refreshToken(refreshToken: string): Promise<TokenPair> {
    try {
      const decoded = JWTService.verifyRefreshToken(refreshToken);

      const session = await this.sessionRepository.validateRefreshToken(decoded.userId, refreshToken);
      if (!session) {
        throw new AppError('INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token', 401);
      }

      const user = await this.userRepository.findById(decoded.userId);
      if (!user || user.status !== 'ACTIVE') {
        throw new AppError('USER_INACTIVE', 'User account is not active', 403);
      }

      const tokens = JWTService.generateTokenPair(this.buildJWTPayload(user));

      await this.sessionRepository.update(session._id.toString(), {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        accessTokenExpiresAt: tokens.accessTokenExpiresAt,
        refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
        lastUsedAt: new Date(),
      });

      logger.info(`Token refreshed for user: ${user.email}`);

      return tokens;
    } catch (error) {
      logger.error('Refresh token error', error);
      throw error;
    }
  }

  async verifyEmail(token: string): Promise<IUser> {
    try {
      const hashedToken = EncryptionService.hashToken(token);

      const user = await this.userRepository.findAll({
        emailVerificationToken: hashedToken,
      } as any);

      if (!user.users || user.users.length === 0) {
        throw new AppError('INVALID_TOKEN', 'Invalid or expired verification token', 400);
      }

      const userDoc = user.users[0];
      if (userDoc.emailVerificationExpires && userDoc.emailVerificationExpires < new Date()) {
        throw new AppError('TOKEN_EXPIRED', 'Verification token has expired', 400);
      }

      userDoc.emailVerified = true;
      userDoc.emailVerificationToken = undefined;
      userDoc.emailVerificationExpires = undefined;

      await userDoc.save();
      logger.info(`Email verified for user: ${userDoc.email}`);

      return userDoc;
    } catch (error) {
      logger.error('Verify email error', error);
      throw error;
    }
  }

  async requestPasswordReset(email: string): Promise<string> {
    try {
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      const resetToken = user.generatePasswordResetToken();
      await user.save();

      logger.info(`Password reset requested for user: ${email}`);

      return resetToken;
    } catch (error) {
      logger.error('Request password reset error', error);
      throw error;
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<IUser> {
    try {
      const hashedToken = EncryptionService.hashToken(token);

      const users = await this.userRepository.findAll({
        passwordResetToken: hashedToken,
      } as any);

      if (!users.users || users.users.length === 0) {
        throw new AppError('INVALID_TOKEN', 'Invalid or expired reset token', 400);
      }

      const user = users.users[0];
      if (user.passwordResetExpires && user.passwordResetExpires < new Date()) {
        throw new AppError('TOKEN_EXPIRED', 'Reset token has expired', 400);
      }

      user.password = newPassword;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      user.loginAttempts = 0;
      user.lockUntil = undefined;

      await user.save();
      logger.info(`Password reset for user: ${user.email}`);

      return user;
    } catch (error) {
      logger.error('Reset password error', error);
      throw error;
    }
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      const userWithPassword = await this.userRepository.findByEmailWithPassword(user.email);
      if (!userWithPassword) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      const passwordMatch = await userWithPassword.comparePassword(oldPassword);
      if (!passwordMatch) {
        throw new AppError('INVALID_PASSWORD', 'Current password is incorrect', 401);
      }

      userWithPassword.password = newPassword;
      userWithPassword.loginAttempts = 0;
      userWithPassword.lockUntil = undefined;

      await userWithPassword.save();
      logger.info(`Password changed for user: ${user.email}`);
    } catch (error) {
      logger.error('Change password error', error);
      throw error;
    }
  }

  private generateTokens(user: IUser): TokenPair {
    return JWTService.generateTokenPair(this.buildJWTPayload(user));
  }

  private buildJWTPayload(user: IUser): JWTPayload {
    return {
      userId: user._id.toString(),
      uuid: user.uuid,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId || '',
    };
  }

  private sanitizeUser(user: IUser): any {
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.emailVerificationToken;
    delete userObj.passwordResetToken;
    delete userObj.twoFactorSecret;
    return userObj;
  }
}

export default AuthService;

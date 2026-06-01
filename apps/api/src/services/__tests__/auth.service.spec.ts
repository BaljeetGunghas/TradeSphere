/**
 * Authentication Service Tests
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import AuthService from '../../services/auth.service.js';
import UserRepository from '../../database/repositories/UserRepository.js';
import SessionRepository from '../../database/repositories/SessionRepository.js';
import { AppError } from '@repo/types';

vi.mock('../../database/repositories/UserRepository.js');
vi.mock('../../database/repositories/SessionRepository.js');
vi.mock('../../utils/jwt.js');
vi.mock('../../utils/encryption.js');

describe('AuthService', () => {
  let authService: AuthService;
  let userRepository: any;
  let sessionRepository: any;

  beforeEach(() => {
    authService = new AuthService();
    userRepository = new UserRepository();
    sessionRepository = new SessionRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('signup', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'John',
        lastName: 'Doe',
      };

      const mockUser = {
        _id: 'user123',
        uuid: 'uuid-123',
        ...userData,
        role: 'CLIENT',
        status: 'ACTIVE',
        toObject: () => userData,
      };

      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(userRepository, 'findByPhone').mockResolvedValue(null);
      vi.spyOn(userRepository, 'create').mockResolvedValue(mockUser);

      const result = await authService.signup(
        userData.email,
        userData.phone,
        userData.password,
        userData.firstName,
        userData.lastName
      );

      expect(result.user).toBeDefined();
      expect(result.tokens).toBeDefined();
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
    });

    it('should throw error if email already exists', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'John',
        lastName: 'Doe',
      };

      const mockUser = { email: userData.email };
      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(mockUser as any);

      await expect(
        authService.signup(
          userData.email,
          userData.phone,
          userData.password,
          userData.firstName,
          userData.lastName
        )
      ).rejects.toThrow();
    });

    it('should throw error if phone already exists', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234',
        firstName: 'John',
        lastName: 'Doe',
      };

      const mockPhone = { phone: userData.phone };
      vi.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(userRepository, 'findByPhone').mockResolvedValue(mockPhone as any);

      await expect(
        authService.signup(
          userData.email,
          userData.phone,
          userData.password,
          userData.firstName,
          userData.lastName
        )
      ).rejects.toThrow();
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const mockUser = {
        _id: 'user123',
        email: 'test@example.com',
        password: 'hashed_password',
        status: 'ACTIVE',
        role: 'CLIENT',
        comparePassword: vi.fn().mockResolvedValue(true),
        isLocked: vi.fn().mockReturnValue(false),
        toObject: () => ({ email: 'test@example.com' }),
      };

      vi.spyOn(userRepository, 'findByEmailWithPassword').mockResolvedValue(mockUser as any);
      vi.spyOn(userRepository, 'resetLoginAttempts').mockResolvedValue(mockUser as any);
      vi.spyOn(userRepository, 'updateLastLogin').mockResolvedValue(mockUser as any);
      vi.spyOn(sessionRepository, 'create').mockResolvedValue({} as any);

      const result = await authService.login('test@example.com', 'password', '127.0.0.1', 'Mozilla', 'device123');

      expect(result.user).toBeDefined();
      expect(result.tokens).toBeDefined();
    });

    it('should throw error if user not found', async () => {
      vi.spyOn(userRepository, 'findByEmailWithPassword').mockResolvedValue(null);

      await expect(authService.login('test@example.com', 'password', '127.0.0.1', 'Mozilla', 'device123')).rejects.toThrow();
    });

    it('should throw error if user is locked', async () => {
      const mockUser = {
        isLocked: vi.fn().mockReturnValue(true),
      };

      vi.spyOn(userRepository, 'findByEmailWithPassword').mockResolvedValue(mockUser as any);

      await expect(authService.login('test@example.com', 'password', '127.0.0.1', 'Mozilla', 'device123')).rejects.toThrow();
    });

    it('should throw error if user is inactive', async () => {
      const mockUser = {
        isLocked: vi.fn().mockReturnValue(false),
        status: 'INACTIVE',
      };

      vi.spyOn(userRepository, 'findByEmailWithPassword').mockResolvedValue(mockUser as any);

      await expect(authService.login('test@example.com', 'password', '127.0.0.1', 'Mozilla', 'device123')).rejects.toThrow();
    });

    it('should throw error if password is incorrect', async () => {
      const mockUser = {
        isLocked: vi.fn().mockReturnValue(false),
        status: 'ACTIVE',
        comparePassword: vi.fn().mockResolvedValue(false),
      };

      vi.spyOn(userRepository, 'findByEmailWithPassword').mockResolvedValue(mockUser as any);
      vi.spyOn(userRepository, 'incrementLoginAttempts').mockResolvedValue(mockUser as any);

      await expect(authService.login('test@example.com', 'wrongpassword', '127.0.0.1', 'Mozilla', 'device123')).rejects.toThrow();
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      const mockSession = { _id: 'session123' };
      vi.spyOn(sessionRepository, 'findByRefreshToken').mockResolvedValue(mockSession as any);
      vi.spyOn(sessionRepository, 'revokeSession').mockResolvedValue(mockSession as any);

      await expect(authService.logout('user123', 'refresh_token')).resolves.toBeUndefined();
    });

    it('should handle logout when session not found', async () => {
      vi.spyOn(sessionRepository, 'findByRefreshToken').mockResolvedValue(null);

      await expect(authService.logout('user123', 'refresh_token')).resolves.toBeUndefined();
    });
  });

  describe('logoutAllDevices', () => {
    it('should logout from all devices', async () => {
      vi.spyOn(sessionRepository, 'revokeSessionsByUserId').mockResolvedValue({} as any);

      await expect(authService.logoutAllDevices('user123')).resolves.toBeUndefined();
      expect(sessionRepository.revokeSessionsByUserId).toHaveBeenCalledWith('user123');
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const mockUser = {
        _id: 'user123',
        status: 'ACTIVE',
        role: 'CLIENT',
      };

      const mockSession = {
        _id: 'session123',
      };

      vi.spyOn(sessionRepository, 'validateRefreshToken').mockResolvedValue(mockSession as any);
      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(sessionRepository, 'update').mockResolvedValue(mockSession as any);

      const result = await authService.refreshToken('refresh_token');

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw error if refresh token is invalid', async () => {
      vi.spyOn(sessionRepository, 'validateRefreshToken').mockResolvedValue(null);

      await expect(authService.refreshToken('invalid_token')).rejects.toThrow();
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const mockUser = {
        _id: 'user123',
        email: 'test@example.com',
        comparePassword: vi.fn().mockResolvedValue(true),
        save: vi.fn(),
      };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(userRepository, 'findByEmailWithPassword').mockResolvedValue(mockUser as any);

      await expect(authService.changePassword('user123', 'oldpassword', 'NewPassword@123')).resolves.toBeUndefined();
    });

    it('should throw error if old password is incorrect', async () => {
      const mockUser = {
        _id: 'user123',
        email: 'test@example.com',
        comparePassword: vi.fn().mockResolvedValue(false),
      };

      vi.spyOn(userRepository, 'findById').mockResolvedValue(mockUser as any);
      vi.spyOn(userRepository, 'findByEmailWithPassword').mockResolvedValue(mockUser as any);

      await expect(authService.changePassword('user123', 'wrongpassword', 'NewPassword@123')).rejects.toThrow();
    });
  });
});

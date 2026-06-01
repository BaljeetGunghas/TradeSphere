/**
 * JWT Token Management
 */

import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import type { JWTPayload } from '@repo/types';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
}

export class JWTService {
  static generateTokenPair(payload: JWTPayload): TokenPair {
    const accessTokenExpiresAt = new Date(Date.now() + config.jwt.accessTokenExpiresIn * 1000);
    const refreshTokenExpiresAt = new Date(Date.now() + config.jwt.refreshTokenExpiresIn * 1000);

    const accessToken = jwt.sign(payload, config.jwt.accessTokenSecret, {
      expiresIn: config.jwt.accessTokenExpiresIn,
      algorithm: 'HS256',
      issuer: 'TradeSphere',
      subject: payload.userId,
    });

    const refreshToken = jwt.sign(
      {
        userId: payload.userId,
        type: 'refresh',
      },
      config.jwt.refreshTokenSecret,
      {
        expiresIn: config.jwt.refreshTokenExpiresIn,
        algorithm: 'HS256',
        issuer: 'TradeSphere',
        subject: payload.userId,
      }
    );

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
    };
  }

  static generateAccessToken(payload: JWTPayload): string {
    return jwt.sign(payload, config.jwt.accessTokenSecret, {
      expiresIn: config.jwt.accessTokenExpiresIn,
      algorithm: 'HS256',
      issuer: 'TradeSphere',
      subject: payload.userId,
    });
  }

  static generateRefreshToken(userId: string): string {
    return jwt.sign(
      {
        userId,
        type: 'refresh',
      },
      config.jwt.refreshTokenSecret,
      {
        expiresIn: config.jwt.refreshTokenExpiresIn,
        algorithm: 'HS256',
        issuer: 'TradeSphere',
        subject: userId,
      }
    );
  }

  static verifyAccessToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, config.jwt.accessTokenSecret, {
        algorithms: ['HS256'],
      });
      return decoded as JWTPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('ACCESS_TOKEN_EXPIRED');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('INVALID_ACCESS_TOKEN');
      }
      throw error;
    }
  }

  static verifyRefreshToken(token: string): { userId: string; type: string } {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshTokenSecret, {
        algorithms: ['HS256'],
      });
      return decoded as { userId: string; type: string };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('REFRESH_TOKEN_EXPIRED');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('INVALID_REFRESH_TOKEN');
      }
      throw error;
    }
  }

  static decodeToken(token: string): any {
    return jwt.decode(token, { complete: true });
  }

  static isTokenExpired(token: string): boolean {
    try {
      const decoded = jwt.decode(token) as any;
      if (!decoded || !decoded.exp) {
        return true;
      }
      return decoded.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  static getTokenExpiration(token: string): Date | null {
    try {
      const decoded = jwt.decode(token) as any;
      if (!decoded || !decoded.exp) {
        return null;
      }
      return new Date(decoded.exp * 1000);
    } catch {
      return null;
    }
  }

  static extractPayload(token: string): JWTPayload | null {
    try {
      return jwt.decode(token) as JWTPayload;
    } catch {
      return null;
    }
  }
}

export default JWTService;

/**
 * Encryption & Password Utilities
 */

import crypto from 'crypto';
import bcrypt from 'bcrypt';
import speakeasy from 'speakeasy';
import { config } from '../config/index.js';

export class EncryptionService {
  private static readonly SALT_ROUNDS = 10;

  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static encryptField(plaintext: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-gcm',
      Buffer.from(config.encryption.encryptionKey, 'hex'),
      iv
    );

    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  static decryptField(ciphertext: string): string {
    const [ivHex, authTagHex, encrypted] = ciphertext.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      Buffer.from(config.encryption.encryptionKey, 'hex'),
      iv
    );

    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  static generateOTP(length: number = 6): string {
    return crypto.randomInt(10 ** length).toString().padStart(length, '0');
  }

  static generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  static verifyOTP(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2,
    });
  }

  static generateTwoFactorSecret(email: string): { secret: string; qrCode: string } {
    const secret = speakeasy.generateSecret({
      name: `TradeSphere (${email})`,
      issuer: 'TradeSphere',
      length: 32,
    });

    return {
      secret: secret.base32,
      qrCode: secret.otpauth_url || '',
    };
  }

  static generateDeviceFingerprint(
    userAgent: string,
    ipAddress: string,
    deviceId: string
  ): string {
    const data = `${userAgent}:${ipAddress}:${deviceId}`;
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  static hashEmail(email: string): string {
    return crypto.createHash('sha256').update(email.toLowerCase()).digest('hex');
  }

  static maskEmail(email: string): string {
    const [localPart, domain] = email.split('@');
    const maskLength = Math.max(1, Math.floor(localPart.length / 2));
    const masked = localPart.substring(0, maskLength) + '*'.repeat(localPart.length - maskLength);
    return `${masked}@${domain}`;
  }

  static maskPhone(phone: string): string {
    return `${phone.substring(0, 3)}${'*'.repeat(phone.length - 6)}${phone.substring(phone.length - 3)}`;
  }

  static generateRandomString(length: number = 16): string {
    return crypto.randomBytes(length).toString('hex').substring(0, length);
  }
}

export default EncryptionService;

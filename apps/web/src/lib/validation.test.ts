import { describe, it, expect } from 'vitest';
import {
  validateEmail,
  validatePasswordStrength,
  validatePasswordMatch,
  validateLength,
  validateRequired,
  validateUrl,
  sanitizeInput,
  validateNumberRange,
  validatePhoneNumber,
} from './validation';

describe('Validation Utilities', () => {
  describe('validateEmail', () => {
    it('should validate correct email format', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name+tag@example.co.uk')).toBe(true);
    });

    it('should reject invalid email format', () => {
      expect(validateEmail('invalid.email')).toBe(false);
      expect(validateEmail('user@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
    });

    it('should reject empty email', () => {
      expect(validateEmail('')).toBe(false);
    });

    it('should reject email with spaces', () => {
      expect(validateEmail('test @example.com')).toBe(false);
    });

    it('should check email length limits', () => {
      const longEmail = 'a'.repeat(255) + '@example.com';
      expect(validateEmail(longEmail)).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate strong password', () => {
      expect(validatePasswordStrength('SecurePass123!')).toBe('strong');
    });

    it('should validate medium password', () => {
      expect(validatePasswordStrength('Password123')).toBe('medium');
    });

    it('should reject weak password', () => {
      expect(validatePasswordStrength('weak')).toBe('weak');
    });

    it('should require minimum 8 characters', () => {
      expect(validatePasswordStrength('Pass1!')).toBe('weak');
    });

    it('should require uppercase letter', () => {
      expect(validatePasswordStrength('password123!')).toBe('weak');
    });

    it('should require lowercase letter', () => {
      expect(validatePasswordStrength('PASSWORD123!')).toBe('weak');
    });

    it('should require number', () => {
      expect(validatePasswordStrength('Password!')).toBe('weak');
    });

    it('should require special character for strong', () => {
      expect(validatePasswordStrength('Password123')).not.toBe('strong');
    });
  });

  describe('validatePasswordMatch', () => {
    it('should validate matching passwords', () => {
      expect(validatePasswordMatch('Password123!', 'Password123!')).toBe(true);
    });

    it('should reject non-matching passwords', () => {
      expect(validatePasswordMatch('Password123!', 'Password456!')).toBe(false);
    });

    it('should be case sensitive', () => {
      expect(validatePasswordMatch('password123!', 'Password123!')).toBe(false);
    });

    it('should reject one empty password', () => {
      expect(validatePasswordMatch('Password123!', '')).toBe(false);
    });
  });

  describe('validateLength', () => {
    it('should validate length within range', () => {
      expect(validateLength('hello', 3, 10)).toBe(true);
    });

    it('should reject length below minimum', () => {
      expect(validateLength('hi', 3, 10)).toBe(false);
    });

    it('should reject length above maximum', () => {
      expect(validateLength('this is too long', 3, 10)).toBe(false);
    });

    it('should accept exact minimum', () => {
      expect(validateLength('abc', 3, 10)).toBe(true);
    });

    it('should accept exact maximum', () => {
      expect(validateLength('abcdefghij', 3, 10)).toBe(true);
    });
  });

  describe('validateRequired', () => {
    it('should validate non-empty string', () => {
      expect(validateRequired('value')).toBe(true);
    });

    it('should reject empty string', () => {
      expect(validateRequired('')).toBe(false);
    });

    it('should reject whitespace only', () => {
      expect(validateRequired('   ')).toBe(false);
    });

    it('should validate string with trimmed whitespace', () => {
      expect(validateRequired('  value  ')).toBe(true);
    });
  });

  describe('validateUrl', () => {
    it('should validate http URL', () => {
      expect(validateUrl('http://example.com')).toBe(true);
    });

    it('should validate https URL', () => {
      expect(validateUrl('https://example.com')).toBe(true);
    });

    it('should validate URL with path', () => {
      expect(validateUrl('https://example.com/path/to/page')).toBe(true);
    });

    it('should validate URL with query params', () => {
      expect(validateUrl('https://example.com?param=value')).toBe(true);
    });

    it('should reject invalid URL', () => {
      expect(validateUrl('not a url')).toBe(false);
    });

    it('should reject URL without protocol', () => {
      expect(validateUrl('example.com')).toBe(false);
    });

    it('should reject javascript protocol', () => {
      expect(validateUrl('javascript:alert("xss")')).toBe(false);
    });

    it('should reject data protocol', () => {
      expect(validateUrl('data:text/html,<script>alert("xss")</script>')).toBe(false);
    });
  });

  describe('validateNumberRange', () => {
    it('should validate number within range', () => {
      expect(validateNumberRange(5, 1, 10)).toBe(true);
    });

    it('should reject number below minimum', () => {
      expect(validateNumberRange(0, 1, 10)).toBe(false);
    });

    it('should reject number above maximum', () => {
      expect(validateNumberRange(11, 1, 10)).toBe(false);
    });

    it('should validate exact minimum', () => {
      expect(validateNumberRange(1, 1, 10)).toBe(true);
    });

    it('should validate exact maximum', () => {
      expect(validateNumberRange(10, 1, 10)).toBe(true);
    });

    it('should work with decimals', () => {
      expect(validateNumberRange(5.5, 1.5, 10.5)).toBe(true);
    });

    it('should reject NaN', () => {
      expect(validateNumberRange(NaN, 1, 10)).toBe(false);
    });
  });

  describe('validatePhoneNumber', () => {
    it('should validate US phone number', () => {
      expect(validatePhoneNumber('+1-234-567-8900')).toBe(true);
      expect(validatePhoneNumber('(234) 567-8900')).toBe(true);
    });

    it('should validate phone number with spaces', () => {
      expect(validatePhoneNumber('234 567 8900')).toBe(true);
    });

    it('should validate 10-digit phone', () => {
      expect(validatePhoneNumber('2345678900')).toBe(true);
    });

    it('should reject invalid phone number', () => {
      expect(validatePhoneNumber('123')).toBe(false);
    });

    it('should reject phone with letters', () => {
      expect(validatePhoneNumber('234-567-890a')).toBe(false);
    });
  });

  describe('sanitizeInput', () => {
    it('should remove null bytes', () => {
      expect(sanitizeInput('hello\x00world')).toBe('helloworld');
    });

    it('should remove control characters', () => {
      expect(sanitizeInput('hello\nworld')).toBe('helloworld');
    });

    it('should truncate to max length', () => {
      expect(sanitizeInput('hello world', 5)).toBe('hello');
    });

    it('should handle normal input', () => {
      expect(sanitizeInput('normal text')).toBe('normal text');
    });

    it('should not modify safe special characters', () => {
      expect(sanitizeInput('hello-world_123')).toBe('hello-world_123');
    });

    it('should remove multiple null bytes', () => {
      expect(sanitizeInput('a\x00b\x00c')).toBe('abc');
    });
  });
});

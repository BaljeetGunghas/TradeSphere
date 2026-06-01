import { describe, it, expect } from 'vitest';
import {
  escapeHtml,
  sanitizeUrl,
  sanitizeInput,
  sanitizeObject,
  validateEmail,
  validatePasswordStrength,
} from './xss';

describe('XSS Prevention', () => {
  describe('escapeHtml', () => {
    it('should escape HTML special characters', () => {
      expect(escapeHtml('<img src=x onerror=alert(1)>'))
        .toBe('&lt;img src=x onerror=alert(1)&gt;');
    });

    it('should escape all dangerous characters', () => {
      const input = '<script>alert("XSS")</script>';
      expect(escapeHtml(input)).toBe(
        '&lt;script&gt;alert(&quot;XSS&quot;)&lt;&#x2F;script&gt;'
      );
    });

    it('should handle empty strings', () => {
      expect(escapeHtml('')).toBe('');
    });

    it('should handle normal text without escaping', () => {
      expect(escapeHtml('Hello World')).toBe('Hello World');
    });

    it('should handle special characters', () => {
      expect(escapeHtml("it's & important")).toBe(
        "it&#39;s &amp; important"
      );
    });
  });

  describe('sanitizeUrl', () => {
    it('should reject javascript: protocol', () => {
      expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    });

    it('should reject data: protocol', () => {
      expect(sanitizeUrl('data:text/html,<script>alert(1)</script>'))
        .toBe('');
    });

    it('should reject vbscript: protocol', () => {
      expect(sanitizeUrl('vbscript:alert(1)')).toBe('');
    });

    it('should allow http URLs', () => {
      expect(sanitizeUrl('http://example.com')).toBe('http://example.com');
    });

    it('should allow https URLs', () => {
      expect(sanitizeUrl('https://example.com')).toBe('https://example.com');
    });

    it('should allow relative URLs', () => {
      expect(sanitizeUrl('/dashboard')).toBe('/dashboard');
    });

    it('should return empty string for null', () => {
      expect(sanitizeUrl(null)).toBe('');
    });

    it('should return empty string for undefined', () => {
      expect(sanitizeUrl(undefined)).toBe('');
    });
  });

  describe('sanitizeInput', () => {
    it('should remove null bytes', () => {
      expect(sanitizeInput('hello\x00world')).toBe('helloworld');
    });

    it('should remove control characters', () => {
      expect(sanitizeInput('hello\x01world')).toBe('helloworld');
    });

    it('should truncate to max length', () => {
      const input = 'a'.repeat(1100);
      expect(sanitizeInput(input, 1000).length).toBe(1000);
    });

    it('should trim whitespace', () => {
      expect(sanitizeInput('  hello  ')).toBe('hello');
    });

    it('should return empty string for non-string input', () => {
      expect(sanitizeInput(null as any)).toBe('');
    });
  });

  describe('sanitizeObject', () => {
    it('should escape string values', () => {
      const obj = { message: '<img src=x onerror=alert(1)>' };
      const result = sanitizeObject(obj) as any;
      expect(result.message).toBe('&lt;img src=x onerror=alert(1)&gt;');
    });

    it('should reject __proto__ key', () => {
      const obj = { __proto__: { polluted: true }, name: 'test' };
      const result = sanitizeObject(obj) as any;
      expect(result.__proto__).toBeUndefined();
      expect(result.name).toBe('test');
    });

    it('should reject constructor key', () => {
      const obj = { constructor: {}, name: 'test' };
      const result = sanitizeObject(obj) as any;
      expect(result.constructor).toBeUndefined();
      expect(result.name).toBe('test');
    });

    it('should reject prototype key', () => {
      const obj = { prototype: {}, name: 'test' };
      const result = sanitizeObject(obj) as any;
      expect(result.prototype).toBeUndefined();
      expect(result.name).toBe('test');
    });

    it('should recursively sanitize arrays', () => {
      const obj = { items: ['<img>', '<script>'] };
      const result = sanitizeObject(obj) as any;
      expect(result.items[0]).toBe('&lt;img&gt;');
      expect(result.items[1]).toBe('&lt;script&gt;');
    });

    it('should preserve null and undefined', () => {
      const obj = { a: null, b: undefined };
      const result = sanitizeObject(obj) as any;
      expect(result.a).toBeNull();
      expect(result.b).toBeUndefined();
    });
  });

  describe('validateEmail', () => {
    it('should accept valid email', () => {
      expect(validateEmail('test@example.com')).toBe(true);
    });

    it('should reject email without @', () => {
      expect(validateEmail('testexample.com')).toBe(false);
    });

    it('should reject email without domain', () => {
      expect(validateEmail('test@')).toBe(false);
    });

    it('should reject email without local part', () => {
      expect(validateEmail('@example.com')).toBe(false);
    });

    it('should reject email that is too long', () => {
      const longEmail = `${'a'.repeat(300)}@example.com`;
      expect(validateEmail(longEmail)).toBe(false);
    });

    it('should accept email with multiple subdomains', () => {
      expect(validateEmail('test@mail.example.co.uk')).toBe(true);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should reject weak password', () => {
      const result = validatePasswordStrength('weak');
      expect(result.valid).toBe(false);
      expect(result.strength).toBe('weak');
    });

    it('should accept strong password', () => {
      const result = validatePasswordStrength('SecurePass123!@#');
      expect(result.valid).toBe(true);
      expect(result.strength).toBe('strong');
    });

    it('should require minimum length', () => {
      const result = validatePasswordStrength('Short1');
      expect(result.requirements.minLength).toBe(false);
    });

    it('should require uppercase', () => {
      const result = validatePasswordStrength('lowercase123');
      expect(result.requirements.hasUppercase).toBe(false);
    });

    it('should require lowercase', () => {
      const result = validatePasswordStrength('UPPERCASE123');
      expect(result.requirements.hasLowercase).toBe(false);
    });

    it('should require number', () => {
      const result = validatePasswordStrength('NoNumbers');
      expect(result.requirements.hasNumber).toBe(false);
    });

    it('should calculate strength correctly', () => {
      const weak = validatePasswordStrength('abcD1');
      expect(weak.strength).toBe('weak');

      const medium = validatePasswordStrength('abcDEF1');
      expect(medium.strength).toBe('medium');

      const strong = validatePasswordStrength('abcDEF1!');
      expect(strong.strength).toBe('strong');
    });
  });
});

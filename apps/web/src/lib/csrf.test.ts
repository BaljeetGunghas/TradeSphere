import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CsrfTokenManager } from './csrf';

describe('CSRF Token Manager', () => {
  let manager: CsrfTokenManager;

  beforeEach(() => {
    manager = new CsrfTokenManager();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should generate token', () => {
    const token = manager.getToken();

    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);
  });

  it('should return same token on subsequent calls', () => {
    const token1 = manager.getToken();
    const token2 = manager.getToken();

    expect(token1).toBe(token2);
  });

  it('should store token in memory', () => {
    const token = manager.getToken();

    expect(manager['tokenCache']).toBe(token);
  });

  it('should generate unique tokens for different instances', () => {
    const manager1 = new CsrfTokenManager();
    const manager2 = new CsrfTokenManager();

    const token1 = manager1.getToken();
    const token2 = manager2.getToken();

    expect(token1).not.toBe(token2);
  });

  it('should validate token correctly', () => {
    const token = manager.getToken();

    expect(manager.validateToken(token)).toBe(true);
  });

  it('should reject invalid token', () => {
    manager.getToken(); // Generate a valid token

    expect(manager.validateToken('invalid-token')).toBe(false);
  });

  it('should reject empty token', () => {
    manager.getToken();

    expect(manager.validateToken('')).toBe(false);
  });

  it('should reject null token', () => {
    manager.getToken();

    expect(manager.validateToken(null as any)).toBe(false);
  });

  it('should refresh token', () => {
    const oldToken = manager.getToken();

    manager.refreshToken();
    const newToken = manager.getToken();

    expect(newToken).not.toBe(oldToken);
  });

  it('should invalidate token after refresh', () => {
    const oldToken = manager.getToken();

    manager.refreshToken();

    expect(manager.validateToken(oldToken)).toBe(false);
  });

  it('should handle token expiry', (done) => {
    const token = manager.getToken();

    // Assume token expires after 1 minute
    expect(manager.isExpired()).toBe(false);

    // Fast-forward time
    vi.useFakeTimers();
    vi.advanceTimersByTime(61 * 60 * 1000); // 61 minutes

    // Token should be expired
    expect(manager.isExpired()).toBe(true);

    vi.useRealTimers();
    done();
  });

  it('should clear token', () => {
    manager.getToken();

    manager.clear();

    // Should generate new token after clear
    const newToken = manager.getToken();
    expect(newToken).toBeDefined();
  });

  it('should get token expiry time', () => {
    manager.getToken();

    const expiryTime = manager.getExpiryTime();

    expect(expiryTime).toBeGreaterThan(Date.now());
  });

  it('should get time until expiry', () => {
    manager.getToken();

    const timeToExpiry = manager.getTimeUntilExpiry();

    expect(timeToExpiry).toBeGreaterThan(0);
    expect(timeToExpiry).toBeLessThanOrEqual(60 * 60 * 1000); // 1 hour in ms
  });

  it('should return negative time for expired token', (done) => {
    manager.getToken();

    vi.useFakeTimers();
    vi.advanceTimersByTime(61 * 60 * 1000); // 61 minutes

    const timeToExpiry = manager.getTimeUntilExpiry();

    expect(timeToExpiry).toBeLessThan(0);

    vi.useRealTimers();
    done();
  });

  it('should throw error on refresh with no token', () => {
    manager['tokenCache'] = null;

    expect(() => manager.refreshToken()).toThrow();
  });

  it('should handle multiple refresh cycles', () => {
    const tokens = new Set<string>();

    for (let i = 0; i < 5; i++) {
      const token = manager.getToken();
      tokens.add(token);

      if (i < 4) {
        manager.refreshToken();
      }
    }

    // Should have 5 unique tokens across refresh cycles
    expect(tokens.size).toBe(5);
  });
});

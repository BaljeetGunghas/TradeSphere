import { useClientAuthStore } from './store';

interface TokenMetadata {
  expiresAt: number;
  refreshToken?: string;
  expiresIn: number;
}

const TOKEN_METADATA_KEY = 'token-metadata';
const TOKEN_REFRESH_BUFFER = 5 * 60 * 1000; // Refresh 5 minutes before expiry

class SessionManager {
  private refreshTimer: NodeJS.Timeout | null = null;
  private isRefreshing = false;

  /**
   * Store token with expiration metadata
   */
  setTokenMetadata(expiresIn: number, refreshToken?: string): void {
    if (typeof window === 'undefined') {
      return;
    }

    const metadata: TokenMetadata = {
      expiresAt: Date.now() + expiresIn * 1000,
      refreshToken,
      expiresIn,
    };

    try {
      sessionStorage.setItem(TOKEN_METADATA_KEY, JSON.stringify(metadata));
    } catch (error) {
      console.error('Failed to store token metadata:', error);
    }
  }

  /**
   * Get token expiration time
   */
  getTokenMetadata(): TokenMetadata | null {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const stored = sessionStorage.getItem(TOKEN_METADATA_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to retrieve token metadata:', error);
      return null;
    }
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(): boolean {
    const metadata = this.getTokenMetadata();
    if (!metadata) {
      return true;
    }

    return Date.now() > metadata.expiresAt;
  }

  /**
   * Get time until token expiry
   */
  getTimeUntilExpiry(): number {
    const metadata = this.getTokenMetadata();
    if (!metadata) {
      return 0;
    }

    const timeLeft = metadata.expiresAt - Date.now();
    return Math.max(0, timeLeft);
  }

  /**
   * Check if token needs refresh (5 minutes before expiry)
   */
  shouldRefreshToken(): boolean {
    const timeLeft = this.getTimeUntilExpiry();
    return timeLeft > 0 && timeLeft < TOKEN_REFRESH_BUFFER;
  }

  /**
   * Setup automatic token refresh
   */
  setupAutoRefresh(onRefresh: () => Promise<void>): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.clearAutoRefresh();

    const checkRefresh = async () => {
      if (!this.isRefreshing && this.shouldRefreshToken()) {
        this.isRefreshing = true;
        try {
          await onRefresh();
        } catch (error) {
          console.error('Token refresh failed:', error);
          // Logout on refresh failure
          useClientAuthStore.getState().logout();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        } finally {
          this.isRefreshing = false;
        }
      }
    };

    // Check every minute
    this.refreshTimer = setInterval(checkRefresh, 60 * 1000);

    // Also check immediately
    checkRefresh().catch(console.error);
  }

  /**
   * Clear automatic token refresh
   */
  clearAutoRefresh(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  /**
   * Clear all session data
   */
  clearSession(): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      sessionStorage.removeItem(TOKEN_METADATA_KEY);
    } catch (error) {
      console.error('Failed to clear session:', error);
    }

    this.clearAutoRefresh();
    this.isRefreshing = false;
  }
}

export const sessionManager = new SessionManager();

/**
 * Decode JWT token payload (client-side only, for validation)
 * WARNING: This does NOT verify the token signature. Signature verification must happen on backend.
 */
export function decodeJWT(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = parts[1];
    const decoded = atob(payload);
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Failed to decode JWT:', error);
    return null;
  }
}

/**
 * Get JWT expiration time
 */
export function getJWTExpiration(token: string): number | null {
  const payload = decodeJWT(token);
  if (!payload || typeof payload.exp !== 'number') {
    return null;
  }

  return payload.exp * 1000; // Convert to milliseconds
}

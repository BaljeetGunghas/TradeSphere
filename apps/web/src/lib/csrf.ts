import { AxiosRequestConfig } from 'axios';

const CSRF_TOKEN_KEY = 'X-CSRF-Token';
const CSRF_COOKIE_NAME = 'csrf-token';

export interface CSRFTokenData {
  token: string;
  expiresAt: number;
}

class CSRFTokenManager {
  private tokenData: CSRFTokenData | null = null;
  private tokenExpiryMs = 1000 * 60 * 60; // 1 hour

  async fetchCSRFToken(): Promise<string> {
    const cached = this.getValidToken();
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(`${this.getApiUrl()}/auth/csrf-token`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch CSRF token: ${response.statusText}`);
      }

      const data = await response.json();
      const token = data.token;

      this.tokenData = {
        token,
        expiresAt: Date.now() + this.tokenExpiryMs,
      };

      return token;
    } catch (error) {
      console.error('CSRF token fetch failed:', error);
      throw error;
    }
  }

  private getValidToken(): string | null {
    if (!this.tokenData) {
      return null;
    }

    if (Date.now() > this.tokenData.expiresAt) {
      this.tokenData = null;
      return null;
    }

    return this.tokenData.token;
  }

  clearToken(): void {
    this.tokenData = null;
  }

  private getApiUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  }

  getToken(): string | null {
    return this.getValidToken();
  }
}

export const csrfTokenManager = new CSRFTokenManager();

export async function getCSRFToken(): Promise<string> {
  return csrfTokenManager.fetchCSRFToken();
}

export async function addCSRFTokenToConfig(
  config: AxiosRequestConfig
): Promise<AxiosRequestConfig> {
  const token = await getCSRFToken();

  if (!config.headers) {
    config.headers = {};
  }

  (config.headers as Record<string, string>)[CSRF_TOKEN_KEY] = token;

  return config;
}

export function getCSRFTokenFromCookie(): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === CSRF_COOKIE_NAME) {
      return decodeURIComponent(value);
    }
  }

  return null;
}

export function setCSRFTokenCookie(token: string): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.cookie = `${CSRF_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; SameSite=Strict; Secure`;
}

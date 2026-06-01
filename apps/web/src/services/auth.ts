import { BaseService } from './base';
import { ClientUser, ClientAuthResponse } from '@/types/client';
import { API_ENDPOINTS } from '@/constants/api';

export class AuthService extends BaseService {
  async login(email: string, password: string): Promise<ClientAuthResponse> {
    return this.post<ClientAuthResponse>(API_ENDPOINTS.AUTH.LOGIN, {
      email,
      password,
    });
  }

  async logout(): Promise<void> {
    await this.post(API_ENDPOINTS.AUTH.LOGOUT);
  }

  async refreshToken(): Promise<ClientAuthResponse> {
    return this.post<ClientAuthResponse>(API_ENDPOINTS.AUTH.REFRESH);
  }

  async getCurrentUser(): Promise<ClientUser> {
    return this.get<ClientUser>(API_ENDPOINTS.AUTH.ME);
  }
}

export const authService = new AuthService();

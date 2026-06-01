import { TradeSphereClient } from '../../client';
import {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RegisterRequest,
  UserInfo,
  ProfileResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  LogoutResponse,
} from './types';

export class AuthModule {
  constructor(private client: TradeSphereClient) {}

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/login', credentials);
    if (response.accessToken) {
      this.client.setToken(response.accessToken);
    }
    return response;
  }

  async register(data: RegisterRequest): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/register', data);
    if (response.accessToken) {
      this.client.setToken(response.accessToken);
    }
    return response;
  }

  async refreshToken(request: RefreshTokenRequest): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/auth/refresh', request);
    if (response.accessToken) {
      this.client.setToken(response.accessToken);
    }
    return response;
  }

  async getProfile(): Promise<UserInfo> {
    const response = await this.client.get<ProfileResponse>('/auth/profile');
    return response.user;
  }

  async updateProfile(data: Partial<UserInfo>): Promise<UserInfo> {
    const response = await this.client.patch<ProfileResponse>('/auth/profile', data);
    return response.user;
  }

  async changePassword(request: ChangePasswordRequest): Promise<void> {
    await this.client.post('/auth/change-password', request);
  }

  async forgotPassword(request: ForgotPasswordRequest): Promise<{ message: string }> {
    return this.client.post('/auth/forgot-password', request);
  }

  async resetPassword(request: ResetPasswordRequest): Promise<void> {
    await this.client.post('/auth/reset-password', request);
  }

  async logout(): Promise<LogoutResponse> {
    const response = await this.client.post<LogoutResponse>('/auth/logout', {});
    this.client.disconnectSocket();
    return response;
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    return this.client.post('/auth/verify-email', { token });
  }

  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    return this.client.post('/auth/resend-verification', { email });
  }
}

import { BaseService } from './base';
import { ClientUser } from '@/types/client';
import { API_ENDPOINTS } from '@/constants/api';

export interface UserProfileUpdate {
  firstName?: string;
  lastName?: string;
  riskProfile?: string;
  investmentExperience?: string;
}

export interface UserSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  marketAlerts: boolean;
  theme: 'light' | 'dark' | 'auto';
}

export class UserService extends BaseService {
  async getProfile(): Promise<ClientUser> {
    return this.get<ClientUser>(API_ENDPOINTS.USERS.PROFILE);
  }

  async updateProfile(data: UserProfileUpdate): Promise<ClientUser> {
    return this.patch<ClientUser>(API_ENDPOINTS.USERS.UPDATE, data);
  }

  async getSettings(): Promise<UserSettings> {
    return this.get<UserSettings>(API_ENDPOINTS.USERS.SETTINGS);
  }

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    return this.patch<UserSettings>(API_ENDPOINTS.USERS.SETTINGS, settings);
  }
}

export const userService = new UserService();

import { BaseService } from './base';
import { API_ENDPOINTS } from '@/constants/api';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  isRead: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
}

export class NotificationService extends BaseService {
  async getNotifications(): Promise<Notification[]> {
    return this.get<Notification[]>(API_ENDPOINTS.NOTIFICATIONS.LIST);
  }

  async markAsRead(id: string): Promise<void> {
    await this.post(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id));
  }

  async markAllAsRead(): Promise<void> {
    await this.post(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
  }

  async deleteNotification(id: string): Promise<void> {
    await this.delete(API_ENDPOINTS.NOTIFICATIONS.DELETE(id));
  }
}

export const notificationService = new NotificationService();

import NotificationPreferenceRepository from '../database/repositories/NotificationPreferenceRepository.js';
import UserRepository from '../database/repositories/UserRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('NotificationPreferenceService');

class NotificationPreferenceService {
  private repository: any;
  private userRepository: any;

  constructor() {
    this.repository = NotificationPreferenceRepository;
    this.userRepository = UserRepository;
  }

  async getPreferences(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    let preferences = await this.repository.findByUserId(userId);
    if (!preferences) {
      preferences = await this.createDefaultPreferences(userId);
    }

    return preferences;
  }

  async createDefaultPreferences(userId: string) {
    const defaultNotificationTypes = [
      { type: 'SYSTEM', enabled: true, channels: ['IN_APP', 'EMAIL'] },
      { type: 'TRADE', enabled: true, channels: ['IN_APP', 'PUSH'] },
      { type: 'PORTFOLIO', enabled: true, channels: ['IN_APP', 'EMAIL'] },
      { type: 'WATCHLIST', enabled: true, channels: ['IN_APP', 'PUSH'] },
      { type: 'PROVIDER', enabled: true, channels: ['IN_APP', 'EMAIL'] },
      { type: 'CLIENT', enabled: true, channels: ['IN_APP'] },
      { type: 'SUBSCRIPTION', enabled: true, channels: ['IN_APP', 'EMAIL'] },
      { type: 'PAYMENT', enabled: true, channels: ['IN_APP', 'EMAIL'] },
      { type: 'LEARNING', enabled: false, channels: ['EMAIL'] },
      { type: 'COMPETITION', enabled: false, channels: ['IN_APP'] },
      { type: 'AI', enabled: true, channels: ['IN_APP'] },
    ];

    const preferences = await this.repository.create({
      userId,
      preferences: {
        notificationsEnabled: true,
        emailEnabled: true,
        smsEnabled: false,
        whatsappEnabled: false,
        pushEnabled: true,
        inAppEnabled: true,
        frequency: 'REAL_TIME',
        language: 'en',
        timezone: 'UTC',
      },
      notificationTypes: defaultNotificationTypes,
      contactInfo: {
        verified: {
          email: false,
          phone: false,
          whatsapp: false,
        },
      },
    });

    logger.info(`Default preferences created for user ${userId}`);
    return preferences;
  }

  async updatePreferences(userId: string, data: any) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.updateOrCreate(userId, data);
    logger.info(`Preferences updated for user ${userId}`);
    return updated;
  }

  async updateNotificationTypes(userId: string, notificationTypes: any[]) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.updateNotificationTypes(userId, notificationTypes);
    logger.info(`Notification types updated for user ${userId}`);
    return updated;
  }

  async updateContactInfo(userId: string, contactInfo: any) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.updateContactInfo(userId, contactInfo);
    logger.info(`Contact info updated for user ${userId}`);
    return updated;
  }

  async enableNotifications(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.enableNotifications(userId);
    logger.info(`Notifications enabled for user ${userId}`);
    return updated;
  }

  async disableNotifications(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.disableNotifications(userId);
    logger.info(`Notifications disabled for user ${userId}`);
    return updated;
  }

  async enableChannel(userId: string, channel: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const validChannels = ['email', 'sms', 'whatsapp', 'push', 'inApp'];
    if (!validChannels.includes(channel)) throw new AppError('INVALID_CHANNEL', 'Invalid channel', 400);

    const updated = await this.repository.enableChannel(userId, channel);
    logger.info(`Channel ${channel} enabled for user ${userId}`);
    return updated;
  }

  async disableChannel(userId: string, channel: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const validChannels = ['email', 'sms', 'whatsapp', 'push', 'inApp'];
    if (!validChannels.includes(channel)) throw new AppError('INVALID_CHANNEL', 'Invalid channel', 400);

    const updated = await this.repository.disableChannel(userId, channel);
    logger.info(`Channel ${channel} disabled for user ${userId}`);
    return updated;
  }

  async enableNotificationType(userId: string, type: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.enableNotificationType(userId, type);
    logger.info(`Notification type ${type} enabled for user ${userId}`);
    return updated;
  }

  async disableNotificationType(userId: string, type: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.disableNotificationType(userId, type);
    logger.info(`Notification type ${type} disabled for user ${userId}`);
    return updated;
  }

  async setQuietHours(userId: string, startTime: string, endTime: string, timezone: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.setQuietHours(userId, startTime, endTime, timezone);
    logger.info(`Quiet hours set for user ${userId}`, { startTime, endTime });
    return updated;
  }

  async disableQuietHours(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.disableQuietHours(userId);
    logger.info(`Quiet hours disabled for user ${userId}`);
    return updated;
  }

  async unsubscribeFromCategory(userId: string, category: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.unsubscribeFromCategory(userId, category);
    logger.info(`User ${userId} unsubscribed from ${category}`);
    return updated;
  }

  async subscribeToCategory(userId: string, category: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);

    const updated = await this.repository.subscribeToCategory(userId, category);
    logger.info(`User ${userId} subscribed to ${category}`);
    return updated;
  }

  async getFrequency(userId: string): Promise<string> {
    const preferences = await this.getPreferences(userId);
    return preferences?.preferences?.frequency || 'REAL_TIME';
  }

  async isChannelEnabled(userId: string, channel: string): Promise<boolean> {
    const preferences = await this.getPreferences(userId);
    if (!preferences) return false;

    const channelMap: any = {
      email: 'emailEnabled',
      sms: 'smsEnabled',
      whatsapp: 'whatsappEnabled',
      push: 'pushEnabled',
      inApp: 'inAppEnabled',
    };

    const field = channelMap[channel];
    return preferences.preferences?.[field] || false;
  }

  async isNotificationTypeEnabled(userId: string, type: string): Promise<boolean> {
    const preferences = await this.getPreferences(userId);
    if (!preferences) return true;

    const notificationType = preferences.notificationTypes?.find((nt: any) => nt.type === type);
    return notificationType?.enabled !== false;
  }

  async isInQuietHours(userId: string): Promise<boolean> {
    const preferences = await this.getPreferences(userId);
    if (!preferences?.preferences?.quietHours?.enabled) return false;

    const now = new Date();
    const startTime = preferences.preferences.quietHours.startTime;
    const endTime = preferences.preferences.quietHours.endTime;

    if (!startTime || !endTime) return false;

    const currentHour = now.getHours().toString().padStart(2, '0');
    return currentHour >= startTime && currentHour <= endTime;
  }
}

export default NotificationPreferenceService;

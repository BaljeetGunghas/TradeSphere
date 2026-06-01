import NotificationPreference, { INotificationPreference } from '../models/NotificationPreference.model.js';

class NotificationPreferenceRepository {
  async create(data: Partial<INotificationPreference>): Promise<INotificationPreference> {
    const preference = new NotificationPreference(data);
    return preference.save();
  }

  async findById(id: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findById(id);
  }

  async findByUserId(userId: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOne({ userId });
  }

  async findAll(page: number = 1, limit: number = 10): Promise<any> {
    const skip = (page - 1) * limit;
    const [preferences, total] = await Promise.all([
      NotificationPreference.find({}).skip(skip).limit(limit).sort({ createdAt: -1 }),
      NotificationPreference.countDocuments({}),
    ]);
    return { data: preferences, total };
  }

  async update(userId: string, data: Partial<INotificationPreference>): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate({ userId }, { ...data, updatedAt: new Date() }, { new: true });
  }

  async updateOrCreate(userId: string, data: Partial<INotificationPreference>): Promise<INotificationPreference> {
    const existing = await this.findByUserId(userId);
    if (existing) {
      return this.update(userId, data) as Promise<INotificationPreference>;
    }
    return this.create({ userId, ...data });
  }

  async updatePreferences(userId: string, preferences: any): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate({ userId }, { preferences }, { new: true });
  }

  async updateNotificationTypes(userId: string, notificationTypes: any[]): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate({ userId }, { notificationTypes }, { new: true });
  }

  async updateContactInfo(userId: string, contactInfo: any): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate({ userId }, { contactInfo }, { new: true });
  }

  async enableNotifications(userId: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId },
      { 'preferences.notificationsEnabled': true },
      { new: true }
    );
  }

  async disableNotifications(userId: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId },
      { 'preferences.notificationsEnabled': false },
      { new: true }
    );
  }

  async enableChannel(userId: string, channel: string): Promise<INotificationPreference | null> {
    const channelMap: any = {
      email: 'emailEnabled',
      sms: 'smsEnabled',
      whatsapp: 'whatsappEnabled',
      push: 'pushEnabled',
      inApp: 'inAppEnabled',
    };

    const field = channelMap[channel];
    if (!field) return null;

    return NotificationPreference.findOneAndUpdate(
      { userId },
      { [`preferences.${field}`]: true },
      { new: true }
    );
  }

  async disableChannel(userId: string, channel: string): Promise<INotificationPreference | null> {
    const channelMap: any = {
      email: 'emailEnabled',
      sms: 'smsEnabled',
      whatsapp: 'whatsappEnabled',
      push: 'pushEnabled',
      inApp: 'inAppEnabled',
    };

    const field = channelMap[channel];
    if (!field) return null;

    return NotificationPreference.findOneAndUpdate(
      { userId },
      { [`preferences.${field}`]: false },
      { new: true }
    );
  }

  async enableNotificationType(userId: string, type: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId, 'notificationTypes.type': type },
      { $set: { 'notificationTypes.$.enabled': true } },
      { new: true }
    );
  }

  async disableNotificationType(userId: string, type: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId, 'notificationTypes.type': type },
      { $set: { 'notificationTypes.$.enabled': false } },
      { new: true }
    );
  }

  async setQuietHours(userId: string, startTime: string, endTime: string, timezone: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId },
      {
        'preferences.quietHours.enabled': true,
        'preferences.quietHours.startTime': startTime,
        'preferences.quietHours.endTime': endTime,
        'preferences.quietHours.timezone': timezone,
      },
      { new: true }
    );
  }

  async disableQuietHours(userId: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId },
      { 'preferences.quietHours.enabled': false },
      { new: true }
    );
  }

  async unsubscribeFromCategory(userId: string, category: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId },
      { $addToSet: { unsubscribedCategories: category } },
      { new: true }
    );
  }

  async subscribeToCategory(userId: string, category: string): Promise<INotificationPreference | null> {
    return NotificationPreference.findOneAndUpdate(
      { userId },
      { $pull: { unsubscribedCategories: category } },
      { new: true }
    );
  }
}

export default new NotificationPreferenceRepository();

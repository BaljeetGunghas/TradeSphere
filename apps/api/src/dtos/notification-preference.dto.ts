export class NotificationPreferenceDTO {
  id!: string;
  userId!: string;
  preferences!: {
    notificationsEnabled: boolean;
    emailEnabled: boolean;
    smsEnabled: boolean;
    whatsappEnabled: boolean;
    pushEnabled: boolean;
    inAppEnabled: boolean;
    frequency: string;
    quietHours?: {
      enabled: boolean;
      startTime?: string;
      endTime?: string;
      timezone?: string;
    };
    language: string;
    timezone: string;
  };
  notificationTypes?: Array<{
    type: string;
    enabled: boolean;
    channels: string[];
  }>;
  contactInfo!: {
    email?: string;
    phone?: string;
    whatsapp?: string;
    verified?: {
      email?: boolean;
      phone?: boolean;
      whatsapp?: boolean;
    };
  };
  createdAt!: Date;
  updatedAt!: Date;
}

export class UpdatePreferencesRequestDTO {
  preferences?: {
    notificationsEnabled?: boolean;
    emailEnabled?: boolean;
    smsEnabled?: boolean;
    whatsappEnabled?: boolean;
    pushEnabled?: boolean;
    inAppEnabled?: boolean;
    frequency?: string;
    language?: string;
    timezone?: string;
  };
}

export class UpdateNotificationTypesRequestDTO {
  notificationTypes!: Array<{
    type: string;
    enabled: boolean;
    channels: string[];
  }>;
}

export class UpdateContactInfoRequestDTO {
  contactInfo!: {
    email?: string;
    phone?: string;
    whatsapp?: string;
  };
}

export class SetQuietHoursRequestDTO {
  startTime!: string;
  endTime!: string;
  timezone!: string;
}

export class ChannelRequestDTO {
  channel!: string;
}

export class CategoryRequestDTO {
  category!: string;
}

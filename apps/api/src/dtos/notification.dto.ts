export class NotificationDTO {
  id!: string;
  userId!: string;
  type!: string;
  title!: string;
  message!: string;
  status!: string;
  priority!: string;
  channels!: string[];
  archived!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class NotificationDetailDTO extends NotificationDTO {
  description?: string;
  data?: any;
  relatedEntity?: {
    type: string;
    id: string;
  };
  delivery?: any;
  actions?: Array<{
    label: string;
    url: string;
    type: string;
  }>;
  attachments?: Array<{
    fileName: string;
    fileUrl: string;
    fileType: string;
  }>;
}

export class CreateNotificationRequestDTO {
  userId!: string;
  type!: string;
  title!: string;
  message!: string;
  channels!: string[];
  priority?: string;
  data?: any;
  templateId?: string;
  templateVariables?: any;
}

export class MarkAsReadRequestDTO {
  ids?: string[];
}

export class NotificationListResponseDTO {
  notifications!: NotificationDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class NotificationStatisticsDTO {
  total!: number;
  unread!: number;
  read!: number;
  byType?: Record<string, number>;
  byPriority?: Record<string, number>;
}

export class NotificationHistoryDTO {
  history!: NotificationDTO[];
  count!: number;
}

export class CreateBulkNotificationRequestDTO {
  userIds!: string[];
  type!: string;
  title!: string;
  message!: string;
  channels!: string[];
  priority?: string;
}

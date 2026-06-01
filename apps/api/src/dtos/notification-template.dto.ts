export class NotificationTemplateDTO {
  id!: string;
  code!: string;
  name!: string;
  type!: string;
  channels!: string[];
  priority!: string;
  isActive!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}

export class NotificationTemplateDetailDTO extends NotificationTemplateDTO {
  description?: string;
  content!: any;
  variables?: Array<{
    name: string;
    type: string;
    required: boolean;
    description?: string;
  }>;
  tags?: string[];
  createdBy!: string;
  updatedBy!: string;
}

export class CreateTemplateRequestDTO {
  code!: string;
  name!: string;
  description?: string;
  type!: string;
  channels!: string[];
  priority?: string;
  content!: any;
  variables?: any[];
  tags?: string[];
}

export class UpdateTemplateRequestDTO {
  name?: string;
  description?: string;
  content?: any;
  variables?: any[];
  tags?: string[];
  priority?: string;
}

export class TemplateListResponseDTO {
  templates!: NotificationTemplateDTO[];
  total!: number;
  page!: number;
  limit!: number;
  totalPages!: number;
}

export class TemplateStatisticsDTO {
  total!: number;
  active!: number;
  inactive!: number;
  byType?: Record<string, number>;
}

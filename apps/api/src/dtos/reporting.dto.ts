export interface CreateReportTemplateDTO {
  name: string;
  slug: string;
  description?: string;
  reportType: string;
  exportFormats: string[];
  sections: SectionConfig[];
  filters?: FilterConfig[];
  parameters?: Record<string, any>;
}

export interface UpdateReportTemplateDTO {
  name?: string;
  description?: string;
  exportFormats?: string[];
  sections?: SectionConfig[];
  filters?: FilterConfig[];
  status?: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
}

export interface SectionConfig {
  name: string;
  enabled: boolean;
  config?: Record<string, any>;
}

export interface FilterConfig {
  name: string;
  type: string;
  required: boolean;
  default?: any;
}

export interface GenerateReportDTO {
  templateId: string;
  exportFormat: string;
  filters?: Record<string, any>;
  generatedFor?: string;
}

export interface CreateScheduleDTO {
  templateId: string;
  name: string;
  frequency: string;
  exportFormat: string;
  recipients: string[];
  description?: string;
  cronExpression?: string;
  deliveryMethod?: string;
  emailSubject?: string;
  emailBody?: string;
  filters?: Record<string, any>;
  scheduledFor?: string;
}

export interface UpdateScheduleDTO {
  name?: string;
  description?: string;
  frequency?: string;
  cronExpression?: string;
  exportFormat?: string;
  recipients?: string[];
  deliveryMethod?: string;
  emailSubject?: string;
  emailBody?: string;
  filters?: Record<string, any>;
}

export interface ReportTemplateResponseDTO {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  reportType: string;
  exportFormats: string[];
  sections: SectionConfig[];
  filters?: FilterConfig[];
  parameters?: Record<string, any>;
  createdBy: string;
  status: string;
  usage: number;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface GeneratedReportResponseDTO {
  _id: string;
  templateId: string;
  templateName: string;
  reportType: string;
  generatedBy: string;
  generatedFor?: string;
  title: string;
  status: string;
  exportFormat: string;
  fileSize: number;
  filePath?: string;
  storageUrl?: string;
  downloadCount: number;
  generatedAt: Date;
  expiresAt?: Date;
  version: number;
}

export interface ReportScheduleResponseDTO {
  _id: string;
  templateId: string;
  templateName: string;
  name: string;
  description?: string;
  frequency: string;
  exportFormat: string;
  recipients: string[];
  deliveryMethod: string;
  isActive: boolean;
  nextRun?: Date;
  lastRun?: Date;
  lastStatus?: string;
  successCount: number;
  failureCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportJobResponseDTO {
  _id: string;
  templateId: string;
  reportId?: string;
  jobType: string;
  priority: string;
  status: string;
  createdBy: string;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  exportFormat: string;
  retryCount: number;
  maxRetries: number;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DownloadReportResponseDTO {
  storageUrl: string;
  fileName: string;
  fileSize: number;
}

export interface ShareReportDTO {
  userId: string;
}

export interface ListTemplatesResponseDTO {
  data: ReportTemplateResponseDTO[];
  total: number;
}

export interface ListGeneratedReportsResponseDTO {
  data: GeneratedReportResponseDTO[];
  total: number;
}

export interface ListSchedulesResponseDTO {
  data: ReportScheduleResponseDTO[];
  total: number;
}

export interface ListJobsResponseDTO {
  data: ReportJobResponseDTO[];
  total: number;
}

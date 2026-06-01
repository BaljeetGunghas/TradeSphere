import { TradeSphereClient } from '../../client';
import {
  Report,
  GenerateReportRequest,
  GenerateReportResponse,
  ReportContent,
  GetReportsRequest,
  GetReportsResponse,
  ScheduleReportRequest,
  ScheduledReport,
} from './types';

export class ReportingModule {
  constructor(private client: TradeSphereClient) {}

  async generateReport(request: GenerateReportRequest): Promise<GenerateReportResponse> {
    return this.client.post('/reporting/generate', request);
  }

  async getReports(request?: GetReportsRequest): Promise<GetReportsResponse> {
    const params = {
      ...(request?.type && { type: request.type }),
      ...(request?.status && { status: request.status }),
      ...(request?.portfolioId && { portfolioId: request.portfolioId }),
      ...(request?.limit && { limit: request.limit }),
      ...(request?.offset && { offset: request.offset }),
    };
    return this.client.get('/reporting/reports', { params });
  }

  async getReport(reportId: string): Promise<Report> {
    return this.client.get(`/reporting/reports/${reportId}`);
  }

  async getReportContent(reportId: string): Promise<ReportContent> {
    return this.client.get(`/reporting/reports/${reportId}/content`);
  }

  async downloadReport(reportId: string, format: 'PDF' | 'JSON' | 'CSV'): Promise<Blob> {
    const response = await this.client.getAxiosInstance().get(
      `/api/v1/reporting/reports/${reportId}/download?format=${format}`,
      {
        responseType: 'blob',
      }
    );
    return response.data;
  }

  async deleteReport(reportId: string): Promise<{ message: string }> {
    return this.client.delete(`/reporting/reports/${reportId}`);
  }

  async scheduleReport(request: ScheduleReportRequest): Promise<ScheduledReport> {
    return this.client.post('/reporting/schedules', request);
  }

  async getScheduledReports(): Promise<ScheduledReport[]> {
    const response = await this.client.get<{ schedules: ScheduledReport[] }>('/reporting/schedules');
    return response.schedules;
  }

  async getScheduledReport(scheduleId: string): Promise<ScheduledReport> {
    return this.client.get(`/reporting/schedules/${scheduleId}`);
  }

  async updateScheduledReport(scheduleId: string, request: Partial<ScheduleReportRequest>): Promise<ScheduledReport> {
    return this.client.patch(`/reporting/schedules/${scheduleId}`, request);
  }

  async deleteScheduledReport(scheduleId: string): Promise<{ message: string }> {
    return this.client.delete(`/reporting/schedules/${scheduleId}`);
  }

  async getReportStatus(reportId: string): Promise<{
    reportId: string;
    status: string;
    progress?: number;
    completedAt?: string;
  }> {
    return this.client.get(`/reporting/reports/${reportId}/status`);
  }

  async getReportHistory(portfolioId: string, limit = 10): Promise<Report[]> {
    const response = await this.client.get<GetReportsResponse>('/reporting/reports', {
      params: { portfolioId, limit, offset: 0 },
    });
    return response.reports;
  }
}

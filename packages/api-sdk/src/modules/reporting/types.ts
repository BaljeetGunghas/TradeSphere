export type ReportType = 'PORTFOLIO_SUMMARY' | 'PERFORMANCE' | 'TAX' | 'AUDIT';
export type ReportStatus = 'PENDING' | 'GENERATING' | 'COMPLETED' | 'FAILED';

export interface Report {
  id: string;
  userId: string;
  portfolioId?: string;
  type: ReportType;
  status: ReportStatus;
  startDate: string;
  endDate: string;
  generatedAt?: string;
  url?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateReportRequest {
  type: ReportType;
  portfolioId?: string;
  startDate: string;
  endDate: string;
  format?: 'PDF' | 'JSON' | 'CSV';
}

export interface GenerateReportResponse {
  reportId: string;
  status: ReportStatus;
  estimatedTime?: number;
}

export interface ReportContent {
  id: string;
  type: ReportType;
  period: {
    startDate: string;
    endDate: string;
  };
  summary: {
    totalReturn: number;
    totalReturnPercent: number;
    totalTrades: number;
    winRate: number;
  };
  details: any;
  generatedAt: string;
}

export interface GetReportsRequest {
  type?: ReportType;
  status?: ReportStatus;
  portfolioId?: string;
  limit?: number;
  offset?: number;
}

export interface GetReportsResponse {
  reports: Report[];
  total: number;
  limit: number;
  offset: number;
}

export interface ScheduleReportRequest {
  type: ReportType;
  portfolioId?: string;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
  email?: string;
  enabled?: boolean;
}

export interface ScheduledReport {
  id: string;
  userId: string;
  type: ReportType;
  portfolioId?: string;
  frequency: string;
  email?: string;
  enabled: boolean;
  nextScheduledTime: string;
  lastGeneratedAt?: string;
}

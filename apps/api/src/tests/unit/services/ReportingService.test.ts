import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ReportingService from '../../../services/ReportingService.js';
import ReportTemplateRepository from '../../../database/repositories/ReportTemplateRepository.js';
import GeneratedReportRepository from '../../../database/repositories/GeneratedReportRepository.js';
import ReportJobRepository from '../../../database/repositories/ReportJobRepository.js';
import ReportScheduleRepository from '../../../database/repositories/ReportScheduleRepository.js';

vi.mock('../../../database/repositories/ReportTemplateRepository.js');
vi.mock('../../../database/repositories/GeneratedReportRepository.js');
vi.mock('../../../database/repositories/ReportJobRepository.js');
vi.mock('../../../database/repositories/ReportScheduleRepository.js');

describe('ReportingService', () => {
  let reportingService: ReportingService;
  const mockQueue = {
    add: vi.fn().mockResolvedValue({ id: 'job-1' }),
  } as any;

  beforeEach(() => {
    reportingService = new ReportingService(mockQueue);
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('createTemplate', () => {
    it('should create a report template successfully', async () => {
      const mockTemplate = {
        _id: 'template-1',
        name: 'Portfolio Report',
        slug: 'portfolio-report',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF', 'CSV'],
        sections: [{ name: 'Summary', enabled: true }],
        status: 'ACTIVE',
      };

      vi.spyOn(ReportTemplateRepository, 'findBySlug').mockResolvedValueOnce(null);
      vi.spyOn(ReportTemplateRepository, 'create').mockResolvedValueOnce(mockTemplate as any);

      const result = await reportingService.createTemplate(
        'Portfolio Report',
        'portfolio-report',
        'PORTFOLIO',
        ['PDF', 'CSV'],
        [{ name: 'Summary', enabled: true }],
        'tenant-1',
        'user-1'
      );

      expect(result).toEqual(mockTemplate);
      expect(ReportTemplateRepository.create).toHaveBeenCalled();
    });

    it('should throw error if slug already exists', async () => {
      vi.spyOn(ReportTemplateRepository, 'findBySlug').mockResolvedValueOnce({ _id: 'existing' } as any);

      await expect(
        reportingService.createTemplate(
          'Portfolio Report',
          'portfolio-report',
          'PORTFOLIO',
          ['PDF', 'CSV'],
          [{ name: 'Summary', enabled: true }],
          'tenant-1',
          'user-1'
        )
      ).rejects.toThrow('Template with this slug already exists');
    });
  });

  describe('listTemplates', () => {
    it('should list templates by report type', async () => {
      const mockTemplates = [
        { _id: 'template-1', name: 'Portfolio Report', reportType: 'PORTFOLIO' },
      ];

      vi.spyOn(ReportTemplateRepository, 'findByType').mockResolvedValueOnce({
        data: mockTemplates as any,
        total: 1,
      });

      const result = await reportingService.listTemplates('tenant-1', 'PORTFOLIO', 1, 50);

      expect(result.data).toEqual(mockTemplates);
      expect(result.total).toBe(1);
    });

    it('should list active templates when no type specified', async () => {
      const mockTemplates = [
        { _id: 'template-1', name: 'Portfolio Report', status: 'ACTIVE' },
      ];

      vi.spyOn(ReportTemplateRepository, 'findActive').mockResolvedValueOnce({
        data: mockTemplates as any,
        total: 1,
      });

      const result = await reportingService.listTemplates('tenant-1');

      expect(result.data).toEqual(mockTemplates);
    });
  });

  describe('generateReport', () => {
    it('should generate report on demand', async () => {
      const mockTemplate = {
        _id: 'template-1',
        name: 'Portfolio Report',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF', 'CSV'],
      };

      const mockReport = {
        _id: 'report-1',
        templateId: 'template-1',
        status: 'GENERATING',
        exportFormat: 'PDF',
      };

      vi.spyOn(ReportTemplateRepository, 'findById').mockResolvedValueOnce(mockTemplate as any);
      vi.spyOn(ReportJobRepository, 'create').mockResolvedValueOnce({ _id: 'job-1' } as any);
      vi.spyOn(GeneratedReportRepository, 'create').mockResolvedValueOnce(mockReport as any);
      vi.spyOn(ReportTemplateRepository, 'incrementUsage').mockResolvedValueOnce(mockTemplate as any);

      const result = await reportingService.generateReport(
        'template-1',
        'tenant-1',
        'user-1',
        'PDF',
        {},
        'client-1'
      );

      expect(result.status).toBe('GENERATING');
      expect(mockQueue.add).toHaveBeenCalled();
      expect(ReportTemplateRepository.incrementUsage).toHaveBeenCalled();
    });

    it('should throw error for unsupported export format', async () => {
      const mockTemplate = {
        _id: 'template-1',
        exportFormats: ['PDF'],
      };

      vi.spyOn(ReportTemplateRepository, 'findById').mockResolvedValueOnce(mockTemplate as any);

      await expect(
        reportingService.generateReport('template-1', 'tenant-1', 'user-1', 'XLSX')
      ).rejects.toThrow('Export format XLSX not supported by template');
    });
  });

  describe('createSchedule', () => {
    it('should create a report schedule', async () => {
      const mockTemplate = {
        _id: 'template-1',
        name: 'Portfolio Report',
      };

      const mockSchedule = {
        _id: 'schedule-1',
        templateId: 'template-1',
        frequency: 'DAILY',
        isActive: true,
      };

      vi.spyOn(ReportTemplateRepository, 'findById').mockResolvedValueOnce(mockTemplate as any);
      vi.spyOn(ReportScheduleRepository, 'create').mockResolvedValueOnce(mockSchedule as any);

      const result = await reportingService.createSchedule(
        'template-1',
        'Daily Report',
        'DAILY',
        'PDF',
        ['user@example.com'],
        'tenant-1',
        'user-1'
      );

      expect(result.frequency).toBe('DAILY');
      expect(result.isActive).toBe(true);
    });
  });

  describe('getGeneratedReport', () => {
    it('should return a generated report', async () => {
      const mockReport = {
        _id: 'report-1',
        title: 'Portfolio Report',
        status: 'COMPLETED',
      };

      vi.spyOn(GeneratedReportRepository, 'findById').mockResolvedValueOnce(mockReport as any);

      const result = await reportingService.getGeneratedReport('report-1', 'tenant-1');

      expect(result).toEqual(mockReport);
    });

    it('should return null if report not found', async () => {
      vi.spyOn(GeneratedReportRepository, 'findById').mockResolvedValueOnce(null);

      const result = await reportingService.getGeneratedReport('report-1', 'tenant-1');

      expect(result).toBeNull();
    });
  });

  describe('downloadReport', () => {
    it('should allow download of completed report', async () => {
      const mockReport = {
        _id: 'report-1',
        status: 'COMPLETED',
        templateName: 'Portfolio Report',
        exportFormat: 'PDF',
        storageUrl: 'https://storage.example.com/report-1.pdf',
        fileSize: 1024,
        generatedAt: new Date(),
      };

      vi.spyOn(GeneratedReportRepository, 'findById').mockResolvedValueOnce(mockReport as any);
      vi.spyOn(GeneratedReportRepository, 'incrementDownloadCount').mockResolvedValueOnce(
        mockReport as any
      );

      const result = await reportingService.downloadReport('report-1', 'tenant-1', 'user-1');

      expect(result.storageUrl).toBe(mockReport.storageUrl);
      expect(GeneratedReportRepository.incrementDownloadCount).toHaveBeenCalled();
    });

    it('should throw error if report not completed', async () => {
      const mockReport = {
        _id: 'report-1',
        status: 'GENERATING',
      };

      vi.spyOn(GeneratedReportRepository, 'findById').mockResolvedValueOnce(mockReport as any);

      await expect(
        reportingService.downloadReport('report-1', 'tenant-1', 'user-1')
      ).rejects.toThrow('Report is not ready for download');
    });
  });

  describe('retryJob', () => {
    it('should retry a failed job', async () => {
      const mockJob = {
        _id: 'job-1',
        reportId: 'report-1',
        templateId: 'template-1',
        retryCount: 1,
        maxRetries: 3,
        status: 'FAILED',
      };

      vi.spyOn(ReportJobRepository, 'findById').mockResolvedValueOnce(mockJob as any);
      vi.spyOn(ReportJobRepository, 'incrementRetry').mockResolvedValueOnce(mockJob as any);
      vi.spyOn(ReportJobRepository, 'updateStatus').mockResolvedValueOnce(mockJob as any);

      const result = await reportingService.retryJob('job-1', 'tenant-1');

      expect(result.retried).toBe(true);
      expect(mockQueue.add).toHaveBeenCalled();
    });

    it('should throw error if max retries exceeded', async () => {
      const mockJob = {
        _id: 'job-1',
        retryCount: 3,
        maxRetries: 3,
      };

      vi.spyOn(ReportJobRepository, 'findById').mockResolvedValueOnce(mockJob as any);

      await expect(reportingService.retryJob('job-1', 'tenant-1')).rejects.toThrow(
        'Maximum retries exceeded'
      );
    });
  });

  describe('toggleSchedule', () => {
    it('should toggle schedule active status', async () => {
      const mockSchedule = {
        _id: 'schedule-1',
        isActive: true,
      };

      vi.spyOn(ReportScheduleRepository, 'toggleActive').mockResolvedValueOnce(
        mockSchedule as any
      );

      const result = await reportingService.toggleSchedule('schedule-1', 'tenant-1', false);

      expect(ReportScheduleRepository.toggleActive).toHaveBeenCalledWith(
        'schedule-1',
        'tenant-1',
        false
      );
    });
  });

  describe('cleanupExpiredReports', () => {
    it('should delete expired reports', async () => {
      const mockReports = [
        { _id: 'report-1', expiresAt: new Date(Date.now() - 1000) },
        { _id: 'report-2', expiresAt: new Date(Date.now() - 1000) },
      ];

      vi.spyOn(GeneratedReportRepository, 'findExpired').mockResolvedValueOnce(
        mockReports as any
      );
      vi.spyOn(GeneratedReportRepository, 'softDelete').mockResolvedValueOnce({} as any);

      const result = await reportingService.cleanupExpiredReports('tenant-1');

      expect(result.deletedCount).toBe(2);
      expect(GeneratedReportRepository.softDelete).toHaveBeenCalledTimes(2);
    });
  });
});

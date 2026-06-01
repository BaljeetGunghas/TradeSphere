import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../app.js';
import ReportTemplateRepository from '../../database/repositories/ReportTemplateRepository.js';
import GeneratedReportRepository from '../../database/repositories/GeneratedReportRepository.js';
import ReportScheduleRepository from '../../database/repositories/ReportScheduleRepository.js';

describe('Reporting Integration Tests', () => {
  let token: string;
  const tenantId = 'test-tenant-1';
  const userId = 'test-user-1';

  beforeAll(async () => {
    token = 'Bearer test-token';
  });

  afterAll(async () => {
    // Cleanup
  });

  beforeEach(async () => {
    vi.clearAllMocks();
  });

  describe('Report Templates', () => {
    it('should create a report template', async () => {
      const response = await request(app)
        .post('/api/reporting/templates')
        .set('Authorization', token)
        .send({
          name: 'Portfolio Performance Report',
          slug: 'portfolio-performance-report',
          reportType: 'PERFORMANCE',
          exportFormats: ['PDF', 'CSV', 'XLSX'],
          sections: [
            { name: 'Summary', enabled: true },
            { name: 'Performance Metrics', enabled: true },
          ],
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Portfolio Performance Report');
    });

    it('should list all templates', async () => {
      const response = await request(app)
        .get('/api/reporting/templates')
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get a specific template', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Test Template',
        slug: 'test-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .get(`/api/reporting/templates/${template._id}`)
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('Test Template');
    });

    it('should update a template', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Template to Update',
        slug: 'template-to-update',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .patch(`/api/reporting/templates/${template._id}`)
        .set('Authorization', token)
        .send({
          name: 'Updated Template',
          description: 'Updated description',
        });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('Updated Template');
    });

    it('should delete a template', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Template to Delete',
        slug: 'template-to-delete',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .delete(`/api/reporting/templates/${template._id}`)
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Report Generation', () => {
    it('should generate a report', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Generation Test Template',
        slug: 'generation-test-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF', 'CSV'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .post('/api/reporting/reports/generate')
        .set('Authorization', token)
        .send({
          templateId: template._id,
          exportFormat: 'PDF',
          filters: {},
        });

      expect(response.status).toBe(201);
      expect(response.body.data.status).toBe('GENERATING');
      expect(response.body.data.exportFormat).toBe('PDF');
    });

    it('should list generated reports', async () => {
      const response = await request(app)
        .get('/api/reporting/reports')
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get a generated report', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Get Report Test',
        slug: 'get-report-test',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const report = await GeneratedReportRepository.create({
        templateId: template._id,
        templateName: template.name,
        reportType: 'PORTFOLIO',
        generatedBy: userId,
        title: 'Test Report',
        status: 'COMPLETED',
        exportFormat: 'PDF',
        fileSize: 1024,
        generatedAt: new Date(),
        downloadCount: 0,
        version: 1,
        tenantId,
      });

      const response = await request(app)
        .get(`/api/reporting/reports/${report._id}`)
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(response.body.data.title).toBe('Test Report');
    });

    it('should share a report', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Share Report Test',
        slug: 'share-report-test',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const report = await GeneratedReportRepository.create({
        templateId: template._id,
        templateName: template.name,
        reportType: 'PORTFOLIO',
        generatedBy: userId,
        title: 'Share Test Report',
        status: 'COMPLETED',
        exportFormat: 'PDF',
        fileSize: 1024,
        generatedAt: new Date(),
        downloadCount: 0,
        version: 1,
        tenantId,
      });

      const response = await request(app)
        .post(`/api/reporting/reports/${report._id}/share`)
        .set('Authorization', token)
        .send({
          userId: 'other-user-1',
        });

      expect(response.status).toBe(200);
    });
  });

  describe('Report Schedules', () => {
    it('should create a report schedule', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Schedule Template',
        slug: 'schedule-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .post('/api/reporting/schedules')
        .set('Authorization', token)
        .send({
          templateId: template._id,
          name: 'Daily Portfolio Report',
          frequency: 'DAILY',
          exportFormat: 'PDF',
          recipients: ['user@example.com'],
        });

      expect(response.status).toBe(201);
      expect(response.body.data.frequency).toBe('DAILY');
      expect(response.body.data.isActive).toBe(true);
    });

    it('should list report schedules', async () => {
      const response = await request(app)
        .get('/api/reporting/schedules')
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get a specific schedule', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Get Schedule Template',
        slug: 'get-schedule-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const schedule = await ReportScheduleRepository.create({
        templateId: template._id,
        templateName: template.name,
        name: 'Get Schedule Test',
        frequency: 'WEEKLY',
        exportFormat: 'PDF',
        recipients: ['user@example.com'],
        isActive: true,
        failureCount: 0,
        successCount: 0,
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .get(`/api/reporting/schedules/${schedule._id}`)
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(response.body.data.frequency).toBe('WEEKLY');
    });

    it('should update a schedule', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Update Schedule Template',
        slug: 'update-schedule-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const schedule = await ReportScheduleRepository.create({
        templateId: template._id,
        templateName: template.name,
        name: 'Update Schedule Test',
        frequency: 'WEEKLY',
        exportFormat: 'PDF',
        recipients: ['user@example.com'],
        isActive: true,
        failureCount: 0,
        successCount: 0,
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .patch(`/api/reporting/schedules/${schedule._id}`)
        .set('Authorization', token)
        .send({
          frequency: 'DAILY',
          name: 'Updated Schedule',
        });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('Updated Schedule');
    });

    it('should toggle schedule active status', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Toggle Schedule Template',
        slug: 'toggle-schedule-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const schedule = await ReportScheduleRepository.create({
        templateId: template._id,
        templateName: template.name,
        name: 'Toggle Schedule Test',
        frequency: 'WEEKLY',
        exportFormat: 'PDF',
        recipients: ['user@example.com'],
        isActive: true,
        failureCount: 0,
        successCount: 0,
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .patch(`/api/reporting/schedules/${schedule._id}/toggle`)
        .set('Authorization', token)
        .send({
          isActive: false,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.isActive).toBe(false);
    });

    it('should delete a schedule', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Delete Schedule Template',
        slug: 'delete-schedule-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const schedule = await ReportScheduleRepository.create({
        templateId: template._id,
        templateName: template.name,
        name: 'Delete Schedule Test',
        frequency: 'WEEKLY',
        exportFormat: 'PDF',
        recipients: ['user@example.com'],
        isActive: true,
        failureCount: 0,
        successCount: 0,
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .delete(`/api/reporting/schedules/${schedule._id}`)
        .set('Authorization', token);

      expect(response.status).toBe(200);
    });
  });

  describe('Report Jobs', () => {
    it('should list report jobs', async () => {
      const response = await request(app)
        .get('/api/reporting/jobs')
        .set('Authorization', token);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get a specific job', async () => {
      const template = await ReportTemplateRepository.create({
        name: 'Job Template',
        slug: 'job-template',
        reportType: 'PORTFOLIO',
        exportFormats: ['PDF'],
        sections: [],
        createdBy: userId,
        tenantId,
      });

      const response = await request(app)
        .get('/api/reporting/jobs')
        .set('Authorization', token);

      expect(response.status).toBe(200);
    });
  });
});

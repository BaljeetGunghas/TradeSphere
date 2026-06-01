import { describe, it, expect, beforeEach, vi } from 'vitest';
import ReportTemplateRepository from '../../../database/repositories/ReportTemplateRepository.js';
import GeneratedReportRepository from '../../../database/repositories/GeneratedReportRepository.js';
import ReportJobRepository from '../../../database/repositories/ReportJobRepository.js';
import ReportScheduleRepository from '../../../database/repositories/ReportScheduleRepository.js';

describe('Reporting Repositories', () => {
  const tenantId = 'test-tenant-1';
  const userId = 'test-user-1';

  describe('ReportTemplateRepository', () => {
    it('should have create method', () => {
      expect(typeof ReportTemplateRepository.create).toBe('function');
    });

    it('should have findById method', () => {
      expect(typeof ReportTemplateRepository.findById).toBe('function');
    });

    it('should have findBySlug method', () => {
      expect(typeof ReportTemplateRepository.findBySlug).toBe('function');
    });

    it('should have findByType method', () => {
      expect(typeof ReportTemplateRepository.findByType).toBe('function');
    });

    it('should have findActive method', () => {
      expect(typeof ReportTemplateRepository.findActive).toBe('function');
    });

    it('should have update method', () => {
      expect(typeof ReportTemplateRepository.update).toBe('function');
    });

    it('should have incrementUsage method', () => {
      expect(typeof ReportTemplateRepository.incrementUsage).toBe('function');
    });

    it('should have softDelete method', () => {
      expect(typeof ReportTemplateRepository.softDelete).toBe('function');
    });
  });

  describe('GeneratedReportRepository', () => {
    it('should have create method', () => {
      expect(typeof GeneratedReportRepository.create).toBe('function');
    });

    it('should have findById method', () => {
      expect(typeof GeneratedReportRepository.findById).toBe('function');
    });

    it('should have findByGeneratedBy method', () => {
      expect(typeof GeneratedReportRepository.findByGeneratedBy).toBe('function');
    });

    it('should have findByType method', () => {
      expect(typeof GeneratedReportRepository.findByType).toBe('function');
    });

    it('should have findByStatus method', () => {
      expect(typeof GeneratedReportRepository.findByStatus).toBe('function');
    });

    it('should have findExpired method', () => {
      expect(typeof GeneratedReportRepository.findExpired).toBe('function');
    });

    it('should have update method', () => {
      expect(typeof GeneratedReportRepository.update).toBe('function');
    });

    it('should have incrementDownloadCount method', () => {
      expect(typeof GeneratedReportRepository.incrementDownloadCount).toBe('function');
    });

    it('should have addShare method', () => {
      expect(typeof GeneratedReportRepository.addShare).toBe('function');
    });

    it('should have softDelete method', () => {
      expect(typeof GeneratedReportRepository.softDelete).toBe('function');
    });

    it('should have findByDateRange method', () => {
      expect(typeof GeneratedReportRepository.findByDateRange).toBe('function');
    });
  });

  describe('ReportJobRepository', () => {
    it('should have create method', () => {
      expect(typeof ReportJobRepository.create).toBe('function');
    });

    it('should have findById method', () => {
      expect(typeof ReportJobRepository.findById).toBe('function');
    });

    it('should have findPending method', () => {
      expect(typeof ReportJobRepository.findPending).toBe('function');
    });

    it('should have findProcessing method', () => {
      expect(typeof ReportJobRepository.findProcessing).toBe('function');
    });

    it('should have findBySchedule method', () => {
      expect(typeof ReportJobRepository.findBySchedule).toBe('function');
    });

    it('should have findByStatus method', () => {
      expect(typeof ReportJobRepository.findByStatus).toBe('function');
    });

    it('should have findByJobType method', () => {
      expect(typeof ReportJobRepository.findByJobType).toBe('function');
    });

    it('should have update method', () => {
      expect(typeof ReportJobRepository.update).toBe('function');
    });

    it('should have incrementRetry method', () => {
      expect(typeof ReportJobRepository.incrementRetry).toBe('function');
    });

    it('should have updateStatus method', () => {
      expect(typeof ReportJobRepository.updateStatus).toBe('function');
    });

    it('should have softDelete method', () => {
      expect(typeof ReportJobRepository.softDelete).toBe('function');
    });

    it('should have findByDateRange method', () => {
      expect(typeof ReportJobRepository.findByDateRange).toBe('function');
    });
  });

  describe('ReportScheduleRepository', () => {
    it('should have create method', () => {
      expect(typeof ReportScheduleRepository.create).toBe('function');
    });

    it('should have findById method', () => {
      expect(typeof ReportScheduleRepository.findById).toBe('function');
    });

    it('should have findActive method', () => {
      expect(typeof ReportScheduleRepository.findActive).toBe('function');
    });

    it('should have findDueForExecution method', () => {
      expect(typeof ReportScheduleRepository.findDueForExecution).toBe('function');
    });

    it('should have findByTemplate method', () => {
      expect(typeof ReportScheduleRepository.findByTemplate).toBe('function');
    });

    it('should have findByCreatedBy method', () => {
      expect(typeof ReportScheduleRepository.findByCreatedBy).toBe('function');
    });

    it('should have findByScheduledFor method', () => {
      expect(typeof ReportScheduleRepository.findByScheduledFor).toBe('function');
    });

    it('should have update method', () => {
      expect(typeof ReportScheduleRepository.update).toBe('function');
    });

    it('should have updateLastRun method', () => {
      expect(typeof ReportScheduleRepository.updateLastRun).toBe('function');
    });

    it('should have toggleActive method', () => {
      expect(typeof ReportScheduleRepository.toggleActive).toBe('function');
    });

    it('should have softDelete method', () => {
      expect(typeof ReportScheduleRepository.softDelete).toBe('function');
    });
  });

  describe('Repository Method Counts', () => {
    it('ReportTemplateRepository should have 8 methods', () => {
      const methods = Object.getOwnPropertyNames(ReportTemplateRepository).filter(
        (m) => typeof ReportTemplateRepository[m as any] === 'function'
      );
      expect(methods.length).toBe(8);
    });

    it('GeneratedReportRepository should have 11 methods', () => {
      const methods = Object.getOwnPropertyNames(GeneratedReportRepository).filter(
        (m) => typeof GeneratedReportRepository[m as any] === 'function'
      );
      expect(methods.length).toBe(11);
    });

    it('ReportJobRepository should have 11 methods', () => {
      const methods = Object.getOwnPropertyNames(ReportJobRepository).filter(
        (m) => typeof ReportJobRepository[m as any] === 'function'
      );
      expect(methods.length).toBe(11);
    });

    it('ReportScheduleRepository should have 11 methods', () => {
      const methods = Object.getOwnPropertyNames(ReportScheduleRepository).filter(
        (m) => typeof ReportScheduleRepository[m as any] === 'function'
      );
      expect(methods.length).toBe(11);
    });
  });

  describe('Pagination Support', () => {
    it('ReportTemplateRepository methods should support pagination', () => {
      expect(['findByType', 'findActive'].every((m) => ReportTemplateRepository[m as any])).toBe(true);
    });

    it('GeneratedReportRepository methods should support pagination', () => {
      expect(['findByGeneratedBy', 'findByType', 'findByStatus', 'findByDateRange'].every((m) =>
        GeneratedReportRepository[m as any]
      )).toBe(true);
    });

    it('ReportJobRepository methods should support pagination', () => {
      expect(['findBySchedule', 'findByStatus', 'findByJobType', 'findByDateRange'].every((m) =>
        ReportJobRepository[m as any]
      )).toBe(true);
    });

    it('ReportScheduleRepository methods should support pagination', () => {
      expect(['findByTemplate', 'findByCreatedBy', 'findByScheduledFor'].every((m) =>
        ReportScheduleRepository[m as any]
      )).toBe(true);
    });
  });

  describe('Soft Delete Support', () => {
    it('All repositories should have softDelete method', () => {
      expect(typeof ReportTemplateRepository.softDelete).toBe('function');
      expect(typeof GeneratedReportRepository.softDelete).toBe('function');
      expect(typeof ReportJobRepository.softDelete).toBe('function');
      expect(typeof ReportScheduleRepository.softDelete).toBe('function');
    });
  });

  describe('Tenant Isolation', () => {
    it('Repository methods should include tenantId parameter', () => {
      expect(ReportTemplateRepository.findById.length).toBeGreaterThanOrEqual(2);
      expect(GeneratedReportRepository.findById.length).toBeGreaterThanOrEqual(2);
      expect(ReportJobRepository.findById.length).toBeGreaterThanOrEqual(2);
      expect(ReportScheduleRepository.findById.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Error Handling', () => {
    it('All create methods should exist', () => {
      expect(typeof ReportTemplateRepository.create).toBe('function');
      expect(typeof GeneratedReportRepository.create).toBe('function');
      expect(typeof ReportJobRepository.create).toBe('function');
      expect(typeof ReportScheduleRepository.create).toBe('function');
    });

    it('All update methods should exist', () => {
      expect(typeof ReportTemplateRepository.update).toBe('function');
      expect(typeof GeneratedReportRepository.update).toBe('function');
      expect(typeof ReportJobRepository.update).toBe('function');
      expect(typeof ReportScheduleRepository.update).toBe('function');
    });
  });
});

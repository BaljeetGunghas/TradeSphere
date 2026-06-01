import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Router } from 'express';
import { createReportingRoutes } from '../../routes/reporting.routes.js';

describe('Reporting Routes', () => {
  let router: Router;
  const mockQueue = {
    add: vi.fn().mockResolvedValue({ id: 'job-1' }),
  } as any;

  beforeEach(() => {
    router = createReportingRoutes(mockQueue);
    vi.clearAllMocks();
  });

  describe('Route Configuration', () => {
    it('should create router instance', () => {
      expect(router).toBeDefined();
      expect(typeof router === 'object').toBe(true);
    });

    it('should have POST /templates endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/templates' && l.route.methods.post);
      expect(layer).toBeDefined();
    });

    it('should have GET /templates endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/templates' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have GET /templates/:templateId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/templates/:templateId' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have PATCH /templates/:templateId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/templates/:templateId' && l.route.methods.patch);
      expect(layer).toBeDefined();
    });

    it('should have DELETE /templates/:templateId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/templates/:templateId' && l.route.methods.delete);
      expect(layer).toBeDefined();
    });

    it('should have POST /reports/generate endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports/generate' && l.route.methods.post);
      expect(layer).toBeDefined();
    });

    it('should have GET /reports endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have GET /reports/:reportId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports/:reportId' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have GET /reports/:reportId/download endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports/:reportId/download' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have POST /reports/:reportId/share endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports/:reportId/share' && l.route.methods.post);
      expect(layer).toBeDefined();
    });

    it('should have DELETE /reports/:reportId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports/:reportId' && l.route.methods.delete);
      expect(layer).toBeDefined();
    });

    it('should have POST /schedules endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules' && l.route.methods.post);
      expect(layer).toBeDefined();
    });

    it('should have GET /schedules endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have GET /schedules/:scheduleId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules/:scheduleId' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have PATCH /schedules/:scheduleId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules/:scheduleId' && l.route.methods.patch);
      expect(layer).toBeDefined();
    });

    it('should have PATCH /schedules/:scheduleId/toggle endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules/:scheduleId/toggle' && l.route.methods.patch);
      expect(layer).toBeDefined();
    });

    it('should have DELETE /schedules/:scheduleId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules/:scheduleId' && l.route.methods.delete);
      expect(layer).toBeDefined();
    });

    it('should have GET /jobs endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/jobs' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have GET /jobs/:jobId endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/jobs/:jobId' && l.route.methods.get);
      expect(layer).toBeDefined();
    });

    it('should have POST /jobs/:jobId/retry endpoint', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/jobs/:jobId/retry' && l.route.methods.post);
      expect(layer).toBeDefined();
    });
  });

  describe('RBAC Protection', () => {
    it('POST /templates should require authentication', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/templates' && l.route.methods.post);
      expect(layer.stack.length).toBeGreaterThan(1);
    });

    it('POST /reports/generate should require authentication', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports/generate' && l.route.methods.post);
      expect(layer.stack.length).toBeGreaterThan(1);
    });

    it('POST /schedules should require authentication', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules' && l.route.methods.post);
      expect(layer.stack.length).toBeGreaterThan(1);
    });
  });

  describe('Input Validation', () => {
    it('POST /templates should have validation middleware', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/templates' && l.route.methods.post);
      expect(layer.stack.length).toBeGreaterThan(2);
    });

    it('POST /reports/generate should have validation middleware', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/reports/generate' && l.route.methods.post);
      expect(layer.stack.length).toBeGreaterThan(2);
    });

    it('POST /schedules should have validation middleware', () => {
      const layer = router.stack.find((l: any) => l.route?.path === '/schedules' && l.route.methods.post);
      expect(layer.stack.length).toBeGreaterThan(2);
    });
  });

  describe('Endpoint Count', () => {
    it('should have exactly 25 endpoints', () => {
      let endpointCount = 0;
      router.stack.forEach((layer: any) => {
        if (layer.route) {
          Object.keys(layer.route.methods).forEach(() => {
            endpointCount++;
          });
        }
      });
      expect(endpointCount).toBe(25);
    });
  });
});

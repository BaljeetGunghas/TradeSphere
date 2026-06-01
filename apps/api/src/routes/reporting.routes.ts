import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import ReportingController from '../controllers/ReportingController.js';
import { validateReportTemplate, validateGenerateReport, validateSchedule } from '../validators/reporting.validators.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { Queue } from 'bullmq';

export function createReportingRoutes(reportQueue: Queue): Router {
  const router = Router();
  const controller = new ReportingController(reportQueue);

  // Template Management Routes
  router.post(
    '/templates',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    validateRequest(validateReportTemplate),
    (req: Request, res: Response, next: NextFunction) => controller.createTemplate(req, res, next)
  );

  router.get(
    '/templates',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT']),
    (req: Request, res: Response, next: NextFunction) => controller.listTemplates(req, res, next)
  );

  router.get(
    '/templates/:templateId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT']),
    (req: Request, res: Response, next: NextFunction) => controller.getTemplate(req, res, next)
  );

  router.patch(
    '/templates/:templateId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.updateTemplate(req, res, next)
  );

  router.delete(
    '/templates/:templateId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.deleteTemplate(req, res, next)
  );

  // Report Generation Routes
  router.post(
    '/reports/generate',
    authenticate,
    authorize(['CLIENT', 'SERVICE_PROVIDER']),
    validateRequest(validateGenerateReport),
    (req: Request, res: Response, next: NextFunction) => controller.generateReport(req, res, next)
  );

  router.get(
    '/reports',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT']),
    (req: Request, res: Response, next: NextFunction) => controller.listGeneratedReports(req, res, next)
  );

  router.get(
    '/reports/:reportId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT']),
    (req: Request, res: Response, next: NextFunction) => controller.getGeneratedReport(req, res, next)
  );

  router.get(
    '/reports/:reportId/download',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT']),
    (req: Request, res: Response, next: NextFunction) => controller.downloadReport(req, res, next)
  );

  router.post(
    '/reports/:reportId/share',
    authenticate,
    authorize(['SERVICE_PROVIDER', 'CLIENT']),
    (req: Request, res: Response, next: NextFunction) => controller.shareReport(req, res, next)
  );

  router.delete(
    '/reports/:reportId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT']),
    (req: Request, res: Response, next: NextFunction) => controller.deleteGeneratedReport(req, res, next)
  );

  // Schedule Routes
  router.post(
    '/schedules',
    authenticate,
    authorize(['SERVICE_PROVIDER']),
    validateRequest(validateSchedule),
    (req: Request, res: Response, next: NextFunction) => controller.createSchedule(req, res, next)
  );

  router.get(
    '/schedules',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.listSchedules(req, res, next)
  );

  router.get(
    '/schedules/:scheduleId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.getSchedule(req, res, next)
  );

  router.patch(
    '/schedules/:scheduleId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.updateSchedule(req, res, next)
  );

  router.patch(
    '/schedules/:scheduleId/toggle',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.toggleSchedule(req, res, next)
  );

  router.delete(
    '/schedules/:scheduleId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.deleteSchedule(req, res, next)
  );

  // Job Routes
  router.get(
    '/jobs',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.listJobs(req, res, next)
  );

  router.get(
    '/jobs/:jobId',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
    (req: Request, res: Response, next: NextFunction) => controller.getJob(req, res, next)
  );

  router.post(
    '/jobs/:jobId/retry',
    authenticate,
    authorize(['SUPER_ADMIN', 'ADMIN']),
    (req: Request, res: Response, next: NextFunction) => controller.retryJob(req, res, next)
  );

  return router;
}

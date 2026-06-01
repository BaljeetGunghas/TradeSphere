import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import NotificationTemplateController from '../controllers/notification-template.controller.js';
import {
  validateCreateTemplate,
  validateUpdateTemplate,
} from '../validators/notification-template.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new NotificationTemplateController();

const templateRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 100,
});

function validateRequest(schema: any) {
  return (req: any, res: any, next: any) => {
    const validation = schema(req.body);
    if (!validation.success) {
      throw new AppError('VALIDATION_ERROR', 'Validation failed', 400, {
        errors: validation.error.errors.map((e: any) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
    }
    next();
  };
}

router.post(
  '/',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('TEMPLATE_CREATE'),
  templateRateLimiter,
  validateRequest(validateCreateTemplate),
  asyncHandler((req, res) => controller.createTemplate(req, res))
);

router.get(
  '/',
  authMiddleware,
  templateRateLimiter,
  asyncHandler((req, res) => controller.listTemplates(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  asyncHandler((req, res) => controller.getTemplate(req, res))
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('TEMPLATE_UPDATE'),
  templateRateLimiter,
  validateRequest(validateUpdateTemplate),
  asyncHandler((req, res) => controller.updateTemplate(req, res))
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('TEMPLATE_DELETE'),
  templateRateLimiter,
  asyncHandler((req, res) => controller.deleteTemplate(req, res))
);

router.patch(
  '/:id/activate',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  templateRateLimiter,
  asyncHandler((req, res) => controller.activateTemplate(req, res))
);

router.patch(
  '/:id/deactivate',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  templateRateLimiter,
  asyncHandler((req, res) => controller.deactivateTemplate(req, res))
);

router.get(
  '/statistics/summary',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

export default router;

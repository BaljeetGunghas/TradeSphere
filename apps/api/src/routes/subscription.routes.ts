import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import SubscriptionController from '../controllers/subscription.controller.js';
import {
  validateCreateSubscription,
  validateUpdateStatus,
  validateRecordPayment,
  validateUpdateUsage,
  validateCancelSubscription,
  validateUpgradePlan,
  validateDowngradePlan,
} from '../validators/subscription.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new SubscriptionController();

const subscriptionRateLimiter = createRateLimiter({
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
  requireRole('SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER'),
  requirePermission('SUBSCRIPTION_CREATE'),
  subscriptionRateLimiter,
  validateRequest(validateCreateSubscription),
  asyncHandler((req, res) => controller.createSubscription(req, res))
);

router.get(
  '/',
  authMiddleware,
  requirePermission('SUBSCRIPTION_VIEW'),
  subscriptionRateLimiter,
  asyncHandler((req, res) => controller.listSubscriptions(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('SUBSCRIPTION_VIEW'),
  asyncHandler((req, res) => controller.getSubscription(req, res))
);

router.get(
  '/client/:clientId',
  authMiddleware,
  requirePermission('SUBSCRIPTION_VIEW'),
  asyncHandler((req, res) => controller.getClientSubscriptions(req, res))
);

router.get(
  '/provider/:providerId',
  authMiddleware,
  requirePermission('SUBSCRIPTION_VIEW'),
  asyncHandler((req, res) => controller.getProviderSubscriptions(req, res))
);

router.patch(
  '/:id/status',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('SUBSCRIPTION_UPDATE'),
  subscriptionRateLimiter,
  validateRequest(validateUpdateStatus),
  asyncHandler((req, res) => controller.updateStatus(req, res))
);

router.post(
  '/:id/payment',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  subscriptionRateLimiter,
  validateRequest(validateRecordPayment),
  asyncHandler((req, res) => controller.recordPayment(req, res))
);

router.patch(
  '/:id/usage',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER'),
  subscriptionRateLimiter,
  validateRequest(validateUpdateUsage),
  asyncHandler((req, res) => controller.updateUsage(req, res))
);

router.post(
  '/:id/renew',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  subscriptionRateLimiter,
  asyncHandler((req, res) => controller.renewSubscription(req, res))
);

router.post(
  '/:id/cancel',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'CLIENT'),
  subscriptionRateLimiter,
  validateRequest(validateCancelSubscription),
  asyncHandler((req, res) => controller.cancelSubscription(req, res))
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('SUBSCRIPTION_DELETE'),
  subscriptionRateLimiter,
  asyncHandler((req, res) => controller.deleteSubscription(req, res))
);

router.post(
  '/:id/upgrade',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'CLIENT'),
  subscriptionRateLimiter,
  validateRequest(validateUpgradePlan),
  asyncHandler((req, res) => controller.upgradePlan(req, res))
);

router.post(
  '/:id/downgrade',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'CLIENT'),
  subscriptionRateLimiter,
  validateRequest(validateDowngradePlan),
  asyncHandler((req, res) => controller.downgradePlan(req, res))
);

router.get(
  '/statistics/all',
  authMiddleware,
  requirePermission('REPORT_VIEW'),
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

router.get(
  '/statistics/plan/:plan',
  authMiddleware,
  requirePermission('REPORT_VIEW'),
  asyncHandler((req, res) => controller.getPlanStatistics(req, res))
);

router.get(
  '/alerts/expiring',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.getExpiringSubscriptions(req, res))
);

router.get(
  '/alerts/upcoming-billing',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.getUpcomingBillings(req, res))
);

router.get(
  '/export/all',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('REPORT_EXPORT'),
  asyncHandler((req, res) => controller.exportSubscriptions(req, res))
);

export default router;

import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import NotificationController from '../controllers/notification.controller.js';
import {
  validateCreateNotification,
  validateMarkAsRead,
  validateCreateBulkNotification,
} from '../validators/notification.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new NotificationController();

const notificationRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 200,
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
  requirePermission('NOTIFICATION_CREATE'),
  notificationRateLimiter,
  validateRequest(validateCreateNotification),
  asyncHandler((req, res) => controller.createNotification(req, res))
);

router.get(
  '/',
  authMiddleware,
  notificationRateLimiter,
  asyncHandler((req, res) => controller.listNotifications(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  asyncHandler((req, res) => controller.getNotification(req, res))
);

router.patch(
  '/:id/read',
  authMiddleware,
  notificationRateLimiter,
  asyncHandler((req, res) => controller.markAsRead(req, res))
);

router.patch(
  '/read-all',
  authMiddleware,
  notificationRateLimiter,
  asyncHandler((req, res) => controller.markAllAsRead(req, res))
);

router.post(
  '/:id/read-multiple',
  authMiddleware,
  notificationRateLimiter,
  validateRequest(validateMarkAsRead),
  asyncHandler((req, res) => controller.markMultipleAsRead(req, res))
);

router.delete(
  '/:id',
  authMiddleware,
  notificationRateLimiter,
  asyncHandler((req, res) => controller.deleteNotification(req, res))
);

router.get(
  '/count/unread',
  authMiddleware,
  asyncHandler((req, res) => controller.getUnreadCount(req, res))
);

router.get(
  '/statistics/summary',
  authMiddleware,
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

router.get(
  '/history/all',
  authMiddleware,
  asyncHandler((req, res) => controller.getNotificationHistory(req, res))
);

router.post(
  '/bulk/create',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('NOTIFICATION_CREATE'),
  notificationRateLimiter,
  validateRequest(validateCreateBulkNotification),
  asyncHandler((req, res) => controller.listNotifications(req, res))
);

router.get(
  '/export/all',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.exportNotifications(req, res))
);

export default router;

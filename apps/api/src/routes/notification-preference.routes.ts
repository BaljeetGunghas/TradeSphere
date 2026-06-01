import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import NotificationPreferenceController from '../controllers/notification-preference.controller.js';
import {
  validateUpdatePreferences,
  validateUpdateNotificationTypes,
  validateUpdateContactInfo,
  validateSetQuietHours,
  validateChannel,
  validateCategory,
} from '../validators/notification-preference.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new NotificationPreferenceController();

const preferenceRateLimiter = createRateLimiter({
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

router.get(
  '/',
  authMiddleware,
  preferenceRateLimiter,
  asyncHandler((req, res) => controller.getPreferences(req, res))
);

router.patch(
  '/',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateUpdatePreferences),
  asyncHandler((req, res) => controller.updatePreferences(req, res))
);

router.patch(
  '/notification-types',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateUpdateNotificationTypes),
  asyncHandler((req, res) => controller.updateNotificationTypes(req, res))
);

router.patch(
  '/contact-info',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateUpdateContactInfo),
  asyncHandler((req, res) => controller.updateContactInfo(req, res))
);

router.post(
  '/enable',
  authMiddleware,
  preferenceRateLimiter,
  asyncHandler((req, res) => controller.enableNotifications(req, res))
);

router.post(
  '/disable',
  authMiddleware,
  preferenceRateLimiter,
  asyncHandler((req, res) => controller.disableNotifications(req, res))
);

router.post(
  '/channel/enable',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateChannel),
  asyncHandler((req, res) => controller.enableChannel(req, res))
);

router.post(
  '/channel/disable',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateChannel),
  asyncHandler((req, res) => controller.disableChannel(req, res))
);

router.post(
  '/quiet-hours/set',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateSetQuietHours),
  asyncHandler((req, res) => controller.setQuietHours(req, res))
);

router.post(
  '/quiet-hours/disable',
  authMiddleware,
  preferenceRateLimiter,
  asyncHandler((req, res) => controller.disableQuietHours(req, res))
);

router.post(
  '/unsubscribe',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateCategory),
  asyncHandler((req, res) => controller.unsubscribeFromCategory(req, res))
);

router.post(
  '/subscribe',
  authMiddleware,
  preferenceRateLimiter,
  validateRequest(validateCategory),
  asyncHandler((req, res) => controller.subscribeToCategory(req, res))
);

export default router;

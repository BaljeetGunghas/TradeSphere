import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission, requireProviderAccess } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import ProviderController from '../controllers/provider.controller.js';
import {
  validateCreateProvider,
  validateUpdateProvider,
  validateUpdateStatus,
  validateVerifyProvider,
  validateUpdateKyc,
  validateUpdateSettings,
} from '../validators/provider.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new ProviderController();

const providerRateLimiter = createRateLimiter({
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
  requirePermission('PROVIDER_CREATE'),
  providerRateLimiter,
  validateRequest(validateCreateProvider),
  asyncHandler((req, res) => controller.createProvider(req, res))
);

router.get(
  '/',
  authMiddleware,
  requirePermission('PROVIDER_VIEW'),
  providerRateLimiter,
  asyncHandler((req, res) => controller.listProviders(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('PROVIDER_VIEW'),
  asyncHandler((req, res) => controller.getProvider(req, res))
);

router.get(
  '/user/:userId',
  authMiddleware,
  asyncHandler((req, res) => controller.getProviderByUserId(req, res))
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER'),
  requirePermission('PROVIDER_UPDATE'),
  providerRateLimiter,
  validateRequest(validateUpdateProvider),
  asyncHandler((req, res) => controller.updateProvider(req, res))
);

router.patch(
  '/:id/status',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('PROVIDER_UPDATE'),
  providerRateLimiter,
  validateRequest(validateUpdateStatus),
  asyncHandler((req, res) => controller.updateStatus(req, res))
);

router.patch(
  '/:id/verify',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('PROVIDER_UPDATE'),
  providerRateLimiter,
  validateRequest(validateVerifyProvider),
  asyncHandler((req, res) => controller.verifyProvider(req, res))
);

router.patch(
  '/:id/kyc',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('PROVIDER_UPDATE'),
  providerRateLimiter,
  validateRequest(validateUpdateKyc),
  asyncHandler((req, res) => controller.updateKyc(req, res))
);

router.patch(
  '/:id/settings',
  authMiddleware,
  requireRole('SERVICE_PROVIDER', 'SUPER_ADMIN', 'ADMIN'),
  providerRateLimiter,
  validateRequest(validateUpdateSettings),
  asyncHandler((req, res) => controller.updateSettings(req, res))
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('PROVIDER_DELETE'),
  providerRateLimiter,
  asyncHandler((req, res) => controller.deleteProvider(req, res))
);

router.get(
  '/:id/statistics',
  authMiddleware,
  requirePermission('PROVIDER_VIEW'),
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

router.get(
  '/:id/dashboard',
  authMiddleware,
  requirePermission('PROVIDER_VIEW'),
  asyncHandler((req, res) => controller.getDashboard(req, res))
);

router.get(
  '/:id/public',
  asyncHandler((req, res) => controller.getPublicProfile(req, res))
);

router.get(
  '/export/all',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('REPORT_EXPORT'),
  asyncHandler((req, res) => controller.exportProviders(req, res))
);

export default router;

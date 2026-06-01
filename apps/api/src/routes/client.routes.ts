import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission, requireClientAccess } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import ClientController from '../controllers/client.controller.js';
import {
  validateCreateClient,
  validateUpdateClient,
  validateUpdateStatus,
  validateVerifyClient,
  validateUpdateKyc,
  validateUpdateRiskProfile,
  validateUpdatePreferences,
} from '../validators/client.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new ClientController();

const clientRateLimiter = createRateLimiter({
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
  requirePermission('CLIENT_CREATE'),
  clientRateLimiter,
  validateRequest(validateCreateClient),
  asyncHandler((req, res) => controller.createClient(req, res))
);

router.get(
  '/',
  authMiddleware,
  requirePermission('CLIENT_VIEW'),
  clientRateLimiter,
  asyncHandler((req, res) => controller.listClients(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('CLIENT_VIEW'),
  asyncHandler((req, res) => controller.getClient(req, res))
);

router.get(
  '/user/:userId',
  authMiddleware,
  asyncHandler((req, res) => controller.getClientByUserId(req, res))
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'CLIENT'),
  requirePermission('CLIENT_UPDATE'),
  clientRateLimiter,
  validateRequest(validateUpdateClient),
  asyncHandler((req, res) => controller.updateClient(req, res))
);

router.patch(
  '/:id/status',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('CLIENT_UPDATE'),
  clientRateLimiter,
  validateRequest(validateUpdateStatus),
  asyncHandler((req, res) => controller.updateStatus(req, res))
);

router.patch(
  '/:id/verify',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('CLIENT_UPDATE'),
  clientRateLimiter,
  validateRequest(validateVerifyClient),
  asyncHandler((req, res) => controller.verifyClient(req, res))
);

router.patch(
  '/:id/kyc',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('CLIENT_UPDATE'),
  clientRateLimiter,
  validateRequest(validateUpdateKyc),
  asyncHandler((req, res) => controller.updateKyc(req, res))
);

router.patch(
  '/:id/risk-profile',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'CLIENT'),
  clientRateLimiter,
  validateRequest(validateUpdateRiskProfile),
  asyncHandler((req, res) => controller.updateRiskProfile(req, res))
);

router.patch(
  '/:id/preferences',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'CLIENT'),
  clientRateLimiter,
  validateRequest(validateUpdatePreferences),
  asyncHandler((req, res) => controller.updatePreferences(req, res))
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('CLIENT_DELETE'),
  clientRateLimiter,
  asyncHandler((req, res) => controller.deleteClient(req, res))
);

router.get(
  '/:id/statistics',
  authMiddleware,
  requirePermission('CLIENT_VIEW'),
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

router.get(
  '/:id/dashboard',
  authMiddleware,
  requirePermission('CLIENT_VIEW'),
  asyncHandler((req, res) => controller.getDashboard(req, res))
);

router.get(
  '/export/all',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('REPORT_EXPORT'),
  asyncHandler((req, res) => controller.exportClients(req, res))
);

export default router;

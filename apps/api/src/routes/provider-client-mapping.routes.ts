import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import ProviderClientMappingController from '../controllers/provider-client-mapping.controller.js';
import {
  validateAssignClient,
  validateUpdateStatus,
  validateUpdateCommission,
  validateRecordTransaction,
  validateUpdatePreferences,
  validateBulkAssign,
} from '../validators/provider-client-mapping.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new ProviderClientMappingController();

const mappingRateLimiter = createRateLimiter({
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
  requirePermission('CLIENT_ASSIGN'),
  mappingRateLimiter,
  validateRequest(validateAssignClient),
  asyncHandler((req, res) => controller.assignClient(req, res))
);

router.get(
  '/',
  authMiddleware,
  requirePermission('MAPPING_VIEW'),
  mappingRateLimiter,
  asyncHandler((req, res) => controller.listMappings(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('MAPPING_VIEW'),
  asyncHandler((req, res) => controller.getMapping(req, res))
);

router.delete(
  '/:providerId/:clientId',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('CLIENT_ASSIGN'),
  mappingRateLimiter,
  asyncHandler((req, res) => controller.unassignClient(req, res))
);

router.get(
  '/provider/:providerId/clients',
  authMiddleware,
  requirePermission('MAPPING_VIEW'),
  asyncHandler((req, res) => controller.getProviderClients(req, res))
);

router.get(
  '/client/:clientId/providers',
  authMiddleware,
  requirePermission('MAPPING_VIEW'),
  asyncHandler((req, res) => controller.getClientProviders(req, res))
);

router.patch(
  '/:id/status',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('MAPPING_UPDATE'),
  mappingRateLimiter,
  validateRequest(validateUpdateStatus),
  asyncHandler((req, res) => controller.updateMappingStatus(req, res))
);

router.patch(
  '/:id/commission',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('MAPPING_UPDATE'),
  mappingRateLimiter,
  validateRequest(validateUpdateCommission),
  asyncHandler((req, res) => controller.updateCommission(req, res))
);

router.post(
  '/:id/record-transaction',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER'),
  mappingRateLimiter,
  validateRequest(validateRecordTransaction),
  asyncHandler((req, res) => controller.recordTransaction(req, res))
);

router.patch(
  '/:id/preferences',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER'),
  mappingRateLimiter,
  validateRequest(validateUpdatePreferences),
  asyncHandler((req, res) => controller.updatePreferences(req, res))
);

router.post(
  '/bulk/assign',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('CLIENT_ASSIGN'),
  mappingRateLimiter,
  validateRequest(validateBulkAssign),
  asyncHandler((req, res) => controller.bulkAssignClients(req, res))
);

router.get(
  '/statistics/all',
  authMiddleware,
  requirePermission('REPORT_VIEW'),
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

router.get(
  '/:providerId/statistics',
  authMiddleware,
  requirePermission('REPORT_VIEW'),
  asyncHandler((req, res) => controller.getProviderStatistics(req, res))
);

router.get(
  '/export/all',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('REPORT_EXPORT'),
  asyncHandler((req, res) => controller.exportMappings(req, res))
);

export default router;

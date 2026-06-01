import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import UserController from '../controllers/user.controller.js';
import {
  validateCreateUser,
  validateUpdateUser,
  validateUpdateProfile,
  validateUpdateStatus,
  validateAssignRole,
  validateBulkOperation,
} from '../validators/user.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new UserController();

const userRateLimiter = createRateLimiter({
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
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  requirePermission('USER_CREATE'),
  userRateLimiter,
  validateRequest(validateCreateUser),
  asyncHandler((req, res) => controller.createUser(req, res))
);

router.get(
  '/',
  authMiddleware,
  requirePermission('USER_VIEW'),
  userRateLimiter,
  asyncHandler((req, res) => controller.listUsers(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  requirePermission('USER_VIEW'),
  userRateLimiter,
  asyncHandler((req, res) => controller.getUser(req, res))
);

router.get(
  '/uuid/:uuid',
  authMiddleware,
  requirePermission('USER_VIEW'),
  asyncHandler((req, res) => controller.getUserByUUID(req, res))
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  requirePermission('USER_UPDATE'),
  userRateLimiter,
  validateRequest(validateUpdateUser),
  asyncHandler((req, res) => controller.updateUser(req, res))
);

router.patch(
  '/:id/profile',
  authMiddleware,
  userRateLimiter,
  validateRequest(validateUpdateProfile),
  asyncHandler((req, res) => controller.updateProfile(req, res))
);

router.patch(
  '/:id/status',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  requirePermission('USER_UPDATE'),
  userRateLimiter,
  validateRequest(validateUpdateStatus),
  asyncHandler((req, res) => controller.updateStatus(req, res))
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  requirePermission('USER_DELETE'),
  userRateLimiter,
  asyncHandler((req, res) => controller.deleteUser(req, res))
);

router.post(
  '/:id/role',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('USER_UPDATE'),
  userRateLimiter,
  validateRequest(validateAssignRole),
  asyncHandler((req, res) => controller.assignRole(req, res))
);

router.post(
  '/bulk/activate',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  requirePermission('USER_UPDATE'),
  userRateLimiter,
  validateRequest(validateBulkOperation),
  asyncHandler((req, res) => controller.bulkActivate(req, res))
);

router.post(
  '/bulk/deactivate',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  requirePermission('USER_UPDATE'),
  userRateLimiter,
  validateRequest(validateBulkOperation),
  asyncHandler((req, res) => controller.bulkDeactivate(req, res))
);

router.post(
  '/bulk/delete',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('USER_DELETE'),
  userRateLimiter,
  validateRequest(validateBulkOperation),
  asyncHandler((req, res) => controller.bulkDelete(req, res))
);

router.get(
  '/statistics/summary',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('USER_VIEW'),
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

router.get(
  '/export/all',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('REPORT_EXPORT'),
  asyncHandler((req, res) => controller.exportUsers(req, res))
);

export default router;

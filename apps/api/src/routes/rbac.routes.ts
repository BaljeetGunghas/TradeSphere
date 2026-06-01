import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import RbacController from '../controllers/rbac.controller.js';
import { validateCreateRole, validateAssignRole, validateCheckPermission } from '../validators/rbac.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new RbacController();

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
  '/roles',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.getAllRoles(req, res))
);

router.get(
  '/roles/:code',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.getRoleByCode(req, res))
);

router.post(
  '/roles',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validateRequest(validateCreateRole),
  asyncHandler((req, res) => controller.createRole(req, res))
);

router.put(
  '/roles/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.updateRole(req, res))
);

router.delete(
  '/roles/:id',
  authMiddleware,
  requireRole('SUPER_ADMIN'),
  asyncHandler((req, res) => controller.deleteRole(req, res))
);

router.post(
  '/roles/:roleId/permissions/:permissionCode',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.grantPermissionToRole(req, res))
);

router.delete(
  '/roles/:roleId/permissions/:permissionCode',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.revokePermissionFromRole(req, res))
);

router.get(
  '/permissions',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  asyncHandler((req, res) => controller.getAllPermissions(req, res))
);

router.get(
  '/permissions/category/:category',
  authMiddleware,
  asyncHandler((req, res) => controller.getPermissionsByCategory(req, res))
);

router.post(
  '/check-permission',
  authMiddleware,
  validateRequest(validateCheckPermission),
  asyncHandler((req, res) => controller.checkPermission(req, res))
);

router.post(
  '/check-permissions',
  authMiddleware,
  asyncHandler((req, res) => controller.checkMultiplePermissions(req, res))
);

router.get(
  '/me/permissions',
  authMiddleware,
  asyncHandler((req, res) => controller.getUserPermissions(req, res))
);

router.post(
  '/users/:userId/role',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  validateRequest(validateAssignRole),
  asyncHandler((req, res) => controller.assignRoleToUser(req, res))
);

router.post(
  '/initialize',
  authMiddleware,
  requireRole('SUPER_ADMIN'),
  asyncHandler((req, res) => controller.initializeDefaults(req, res))
);

export default router;

import { Router } from 'express';
import multer from 'multer';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import FileUploadController from '../controllers/file-upload.controller.js';
import {
  validateUploadDocument,
  validateUploadImage,
  validateUploadCertificate,
  validateUploadLearningAsset,
  validateUploadReport,
  validateShareWithUsers,
} from '../validators/file-upload.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new FileUploadController();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 104857600 },
});

const uploadRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 50,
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
  '/documents',
  authMiddleware,
  uploadRateLimiter,
  upload.single('file'),
  validateRequest(validateUploadDocument),
  asyncHandler((req, res) => controller.uploadDocument(req, res))
);

router.post(
  '/images',
  authMiddleware,
  uploadRateLimiter,
  upload.single('file'),
  validateRequest(validateUploadImage),
  asyncHandler((req, res) => controller.uploadImage(req, res))
);

router.post(
  '/certificates',
  authMiddleware,
  uploadRateLimiter,
  upload.single('file'),
  validateRequest(validateUploadCertificate),
  asyncHandler((req, res) => controller.uploadCertificate(req, res))
);

router.post(
  '/learning-assets',
  authMiddleware,
  uploadRateLimiter,
  upload.single('file'),
  validateRequest(validateUploadLearningAsset),
  asyncHandler((req, res) => controller.uploadLearningAsset(req, res))
);

router.post(
  '/reports',
  authMiddleware,
  uploadRateLimiter,
  upload.single('file'),
  validateRequest(validateUploadReport),
  asyncHandler((req, res) => controller.uploadReport(req, res))
);

router.get(
  '/:id',
  authMiddleware,
  asyncHandler((req, res) => controller.getFile(req, res))
);

router.get(
  '/:id/signed-url',
  authMiddleware,
  asyncHandler((req, res) => controller.getSignedUrl(req, res))
);

router.delete(
  '/:id',
  authMiddleware,
  uploadRateLimiter,
  asyncHandler((req, res) => controller.deleteFile(req, res))
);

router.get(
  '/list/all',
  authMiddleware,
  asyncHandler((req, res) => controller.listUserFiles(req, res))
);

router.get(
  '/statistics/summary',
  authMiddleware,
  asyncHandler((req, res) => controller.getStatistics(req, res))
);

router.patch(
  '/:id/public',
  authMiddleware,
  uploadRateLimiter,
  asyncHandler((req, res) => controller.makePublic(req, res))
);

router.patch(
  '/:id/private',
  authMiddleware,
  uploadRateLimiter,
  asyncHandler((req, res) => controller.makePrivate(req, res))
);

router.post(
  '/:id/share',
  authMiddleware,
  uploadRateLimiter,
  validateRequest(validateShareWithUsers),
  asyncHandler((req, res) => controller.shareWithUsers(req, res))
);

export default router;

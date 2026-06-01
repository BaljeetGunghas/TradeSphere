import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { createRateLimiter } from '../middleware/rate-limit.middleware.js';
import MarketDataController from '../controllers/market-data.controller.js';
import { validateSyncInstruments, validateSyncPrices } from '../validators/market-data.validator.js';
import { AppError } from '@repo/types';

const router = Router();
const controller = new MarketDataController();

const marketRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 200,
});

const syncRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 10,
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
  '/status',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getMarketStatus(req, res))
);

router.get(
  '/holidays',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getMarketHolidays(req, res))
);

router.get(
  '/exchanges',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getExchanges(req, res))
);

router.get(
  '/indices',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getIndices(req, res))
);

router.get(
  '/instruments',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.listInstruments(req, res))
);

router.get(
  '/instruments/:id',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getInstrument(req, res))
);

router.get(
  '/gainers',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getGainers(req, res))
);

router.get(
  '/losers',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getLosers(req, res))
);

router.get(
  '/active',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getMostActive(req, res))
);

router.get(
  '/price/:symbol/:exchange',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getPrice(req, res))
);

router.get(
  '/history/:symbol/:exchange',
  authMiddleware,
  marketRateLimiter,
  asyncHandler((req, res) => controller.getPriceHistory(req, res))
);

router.post(
  '/sync/instruments',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('MARKET_SYNC'),
  syncRateLimiter,
  validateRequest(validateSyncInstruments),
  asyncHandler((req, res) => controller.syncInstruments(req, res))
);

router.post(
  '/sync/prices',
  authMiddleware,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  requirePermission('MARKET_SYNC'),
  syncRateLimiter,
  validateRequest(validateSyncPrices),
  asyncHandler((req, res) => controller.syncPrices(req, res))
);

export default router;

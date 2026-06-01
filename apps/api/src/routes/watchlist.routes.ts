import { Router, Request, Response, NextFunction } from 'express';
import WatchlistController from '../controllers/watchlist.controller.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { rateLimit } from '../middleware/rate-limit.middleware.js';
import { validateRequest } from '../middleware/validation.middleware.js';
import {
  createWatchlistSchema,
  updateWatchlistSchema,
  addItemSchema,
  reorderItemsSchema,
  shareWatchlistSchema,
  importWatchlistSchema,
} from '../validators/watchlist.validator.js';

const router = Router();

const readLimit = rateLimit(200, 60);
const writeLimit = rateLimit(50, 60);

router.use(authMiddleware);

router.post(
  '/',
  writeLimit,
  validateRequest(createWatchlistSchema),
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.createWatchlist(req, res).catch(next)
);

router.get(
  '/',
  readLimit,
  requireRole(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER', 'CLIENT']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.listWatchlists(req, res).catch(next)
);

router.get(
  '/my/watchlists',
  readLimit,
  requireRole(['SERVICE_PROVIDER', 'CLIENT']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.listMyWatchlists(req, res).catch(next)
);

router.get(
  '/public/watchlists',
  readLimit,
  (req: Request, res: Response, next: NextFunction) => WatchlistController.listPublicWatchlists(req, res).catch(next)
);

router.get(
  '/shared/watchlists',
  readLimit,
  requireRole(['SERVICE_PROVIDER', 'CLIENT']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.listSharedWatchlists(req, res).catch(next)
);

router.get(
  '/:id',
  readLimit,
  (req: Request, res: Response, next: NextFunction) => WatchlistController.getWatchlist(req, res).catch(next)
);

router.put(
  '/:id',
  writeLimit,
  validateRequest(updateWatchlistSchema),
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.updateWatchlist(req, res).catch(next)
);

router.delete(
  '/:id',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.deleteWatchlist(req, res).catch(next)
);

router.post(
  '/:id/clone',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.cloneWatchlist(req, res).catch(next)
);

router.post(
  '/:id/archive',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.archiveWatchlist(req, res).catch(next)
);

router.post(
  '/:id/restore',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.restoreWatchlist(req, res).catch(next)
);

router.post(
  '/:id/default',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.setDefault(req, res).catch(next)
);

router.post(
  '/:id/items',
  writeLimit,
  validateRequest(addItemSchema),
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.addItem(req, res).catch(next)
);

router.get(
  '/:id/items',
  readLimit,
  (req: Request, res: Response, next: NextFunction) => WatchlistController.getItems(req, res).catch(next)
);

router.delete(
  '/:id/items/:itemId',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.removeItem(req, res).catch(next)
);

router.patch(
  '/:id/items/reorder',
  writeLimit,
  validateRequest(reorderItemsSchema),
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.reorderItems(req, res).catch(next)
);

router.post(
  '/:id/items/bulk',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.bulkAddItems(req, res).catch(next)
);

router.delete(
  '/:id/items/bulk',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.bulkRemoveItems(req, res).catch(next)
);

router.post(
  '/:id/share',
  writeLimit,
  validateRequest(shareWatchlistSchema),
  requireRole(['SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.shareWatchlist(req, res).catch(next)
);

router.delete(
  '/:id/share/:shareId',
  writeLimit,
  requireRole(['SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.revokeAccess(req, res).catch(next)
);

router.get(
  '/:id/share',
  readLimit,
  requireRole(['SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.getSharedWith(req, res).catch(next)
);

router.get(
  '/:id/statistics',
  readLimit,
  (req: Request, res: Response, next: NextFunction) => WatchlistController.getStatistics(req, res).catch(next)
);

router.get(
  '/:id/export',
  readLimit,
  (req: Request, res: Response, next: NextFunction) => WatchlistController.exportWatchlist(req, res).catch(next)
);

router.post(
  '/import/data',
  writeLimit,
  validateRequest(importWatchlistSchema),
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => WatchlistController.importWatchlist(req, res).catch(next)
);

export default router;

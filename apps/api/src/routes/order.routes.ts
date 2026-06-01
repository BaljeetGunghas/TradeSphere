import { Router, Request, Response, NextFunction } from 'express';
import OrderController from '../controllers/order.controller.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rate-limit.middleware.js';
import { validateRequest } from '../middleware/validation.middleware.js';
import {
  createOrderSchema,
  bracketOrderSchema,
} from '../validators/order.validator.js';

const router = Router();

const readLimit = rateLimit(300, 60);
const writeLimit = rateLimit(100, 60);

router.use(authMiddleware);

router.post(
  '/',
  writeLimit,
  validateRequest(createOrderSchema),
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => OrderController.createOrder(req, res).catch(next)
);

router.get(
  '/',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => OrderController.listOrders(req, res).catch(next)
);

router.get(
  '/active',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getActiveOrders(req, res).catch(next)
);

router.get(
  '/:id',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getOrder(req, res).catch(next)
);

router.delete(
  '/:id',
  writeLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => OrderController.cancelOrder(req, res).catch(next)
);

router.get(
  '/:id/status',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getOrderStatus(req, res).catch(next)
);

router.get(
  '/summary/orders',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getOrderSummary(req, res).catch(next)
);

router.get(
  '/summary/trades',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getTradeSummary(req, res).catch(next)
);

router.get(
  '/trades/today',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getTodayTrades(req, res).catch(next)
);

router.post(
  '/bracket/create',
  writeLimit,
  validateRequest(bracketOrderSchema),
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => OrderController.createBracketOrder(req, res).catch(next)
);

router.get(
  '/range/orders',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getOrdersInRange(req, res).catch(next)
);

router.get(
  '/range/trades',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => OrderController.getTradesInRange(req, res).catch(next)
);

export default router;

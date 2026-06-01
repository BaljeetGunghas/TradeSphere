import { Router, Request, Response, NextFunction } from 'express';
import PositionController from '../controllers/position.controller.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rate-limit.middleware.js';

const router = Router();

const readLimit = rateLimit(300, 60);

router.use(authMiddleware);

router.get(
  '/',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => PositionController.listOpenPositions(req, res).catch(next)
);

router.get(
  '/all',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getAllPositions(req, res).catch(next)
);

router.get(
  '/:id',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getPosition(req, res).catch(next)
);

router.get(
  '/intraday/positions',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getIntradayPositions(req, res).catch(next)
);

router.get(
  '/delivery/positions',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getDeliveryPositions(req, res).catch(next)
);

router.get(
  '/summary/overview',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getPositionSummary(req, res).catch(next)
);

router.get(
  '/summary/pnl',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getPnlSummary(req, res).catch(next)
);

router.get(
  '/gainers/top',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getTopGainers(req, res).catch(next)
);

router.get(
  '/losers/top',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getTopLosers(req, res).catch(next)
);

router.get(
  '/closed/list',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PositionController.getClosedPositions(req, res).catch(next)
);

export default router;

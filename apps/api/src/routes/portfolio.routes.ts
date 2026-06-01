import { Router, Request, Response, NextFunction } from 'express';
import PortfolioController from '../controllers/portfolio.controller.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rate-limit.middleware.js';

const router = Router();

const readLimit = rateLimit(200, 60);
const writeLimit = rateLimit(50, 60);

router.use(authMiddleware);

router.get(
  '/',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getPortfolio(req, res).catch(next)
);

router.get(
  '/summary',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getPortfolioSummary(req, res).catch(next)
);

router.get(
  '/performance',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getPortfolioPerformance(req, res).catch(next)
);

router.get(
  '/allocation',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getPortfolioAllocation(req, res).catch(next)
);

router.get(
  '/history',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getPortfolioHistory(req, res).catch(next)
);

router.get(
  '/pnl/summary',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getPnLSummary(req, res).catch(next)
);

router.get(
  '/pnl/history',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getPnLHistory(req, res).catch(next)
);

router.get(
  '/risk/summary',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getRiskSummary(req, res).catch(next)
);

router.get(
  '/risk/alerts',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.getRiskAlerts(req, res).catch(next)
);

router.post(
  '/metrics/update',
  writeLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => PortfolioController.updatePortfolioMetrics(req, res).catch(next)
);

export default router;

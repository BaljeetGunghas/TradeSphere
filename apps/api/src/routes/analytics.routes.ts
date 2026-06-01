import { Router, Request, Response, NextFunction } from 'express';
import AnalyticsController from '../controllers/analytics.controller.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rate-limit.middleware.js';

const router = Router();

const readLimit = rateLimit(300, 60);

router.use(authMiddleware);

router.get(
  '/dashboard',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getDashboard(req, res).catch(next)
);

router.get(
  '/client',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getClientAnalytics(req, res).catch(next)
);

router.get(
  '/provider',
  readLimit,
  requireRole(['SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getProviderAnalytics(req, res).catch(next)
);

router.get(
  '/portfolio/:portfolioId',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getPortfolioAnalytics(req, res).catch(next)
);

router.get(
  '/trades',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getTradeAnalytics(req, res).catch(next)
);

router.get(
  '/performance',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getPerformanceAnalytics(req, res).catch(next)
);

router.get(
  '/risk',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getRiskAnalytics(req, res).catch(next)
);

router.get(
  '/sector',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getSectorAnalytics(req, res).catch(next)
);

router.get(
  '/leaderboard',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER', 'SUPER_ADMIN']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getLeaderboard(req, res).catch(next)
);

router.get(
  '/leaderboard/position',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getMyLeaderboardPosition(req, res).catch(next)
);

router.get(
  '/snapshots',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.getSnapshots(req, res).catch(next)
);

router.get(
  '/comparison',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => AnalyticsController.comparePerformance(req, res).catch(next)
);

export default router;

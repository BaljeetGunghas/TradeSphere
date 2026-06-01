import { Router, Request, Response, NextFunction } from 'express';
import ExecutionController from '../controllers/execution.controller.js';
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rate-limit.middleware.js';
import { validateRequest } from '../middleware/validation.middleware.js';
import { executeOrderSchema } from '../validators/execution.validator.js';

const router = Router();

const readLimit = rateLimit(300, 60);
const writeLimit = rateLimit(100, 60);

router.use(authMiddleware);

router.get(
  '/',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.listExecutions(req, res).catch(next)
);

router.get(
  '/:id',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.getExecution(req, res).catch(next)
);

router.get(
  '/orders/:orderId/executions',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.getOrderExecutions(req, res).catch(next)
);

router.post(
  '/orders/:orderId/execute',
  writeLimit,
  validateRequest(executeOrderSchema),
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.executeOrder(req, res).catch(next)
);

router.post(
  '/:id/mark-successful',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.markExecutionSuccessful(req, res).catch(next)
);

router.post(
  '/:id/mark-failed',
  writeLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.markExecutionFailed(req, res).catch(next)
);

router.post(
  '/:id/retry',
  writeLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.retryFailedExecution(req, res).catch(next)
);

router.get(
  '/trades/today',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.getTodayExecutions(req, res).catch(next)
);

router.get(
  '/stats/overview',
  readLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.getExecutionStats(req, res).catch(next)
);

router.get(
  '/failed/list',
  readLimit,
  requireRole(['SUPER_ADMIN', 'ADMIN']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.getFailedExecutions(req, res).catch(next)
);

router.get(
  '/range/executions',
  readLimit,
  requireRole(['CLIENT', 'SERVICE_PROVIDER']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.getExecutionsInRange(req, res).catch(next)
);

router.post(
  '/bulk/execute',
  writeLimit,
  requireRole(['CLIENT']),
  (req: Request, res: Response, next: NextFunction) => ExecutionController.bulkExecuteOrders(req, res).catch(next)
);

export default router;

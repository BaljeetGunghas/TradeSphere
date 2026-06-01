import { Router } from 'express';
import AiController from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { asyncHandler } from '../utils/async-handler.js';

const aiRouter = Router();

aiRouter.use(authenticate);

aiRouter.post(
  '/chat',
  asyncHandler(AiController.chat)
);

aiRouter.post(
  '/conversations',
  asyncHandler(AiController.createConversation)
);

aiRouter.get(
  '/conversations',
  asyncHandler(AiController.getConversations)
);

aiRouter.post(
  '/insights',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(AiController.generateInsight)
);

aiRouter.get(
  '/insights',
  asyncHandler(AiController.getInsights)
);

aiRouter.post(
  '/recommendations',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(AiController.generateRecommendation)
);

aiRouter.get(
  '/recommendations',
  asyncHandler(AiController.getRecommendations)
);

aiRouter.post(
  '/feedback',
  asyncHandler(AiController.createFeedback)
);

aiRouter.get(
  '/providers',
  authorize(['SUPER_ADMIN', 'ADMIN']),
  asyncHandler(AiController.getProviders)
);

aiRouter.patch(
  '/provider',
  authorize(['SUPER_ADMIN', 'ADMIN']),
  asyncHandler(AiController.switchProvider)
);

aiRouter.get(
  '/analytics',
  authorize(['SUPER_ADMIN', 'ADMIN']),
  asyncHandler(AiController.getAnalytics)
);

export default aiRouter;

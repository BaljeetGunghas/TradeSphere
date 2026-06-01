import { Router } from 'express';
import LearningController from '../controllers/learning.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { asyncHandler } from '../utils/async-handler.js';

const learningRouter = Router();

learningRouter.use(authenticate);

// Course endpoints
learningRouter.post(
  '/courses',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(LearningController.createCourse)
);

learningRouter.get(
  '/courses',
  asyncHandler(LearningController.getPublishedCourses)
);

learningRouter.get(
  '/courses/featured',
  asyncHandler(LearningController.getFeaturedCourses)
);

learningRouter.get(
  '/courses/trending',
  asyncHandler(LearningController.getTrendingCourses)
);

learningRouter.get(
  '/courses/search',
  asyncHandler(LearningController.searchCourses)
);

learningRouter.get(
  '/courses/category/:category',
  asyncHandler(LearningController.getCoursesByCategory)
);

learningRouter.get(
  '/courses/:id',
  asyncHandler(LearningController.getCourse)
);

// Enrollment endpoints
learningRouter.post(
  '/courses/enroll',
  asyncHandler(LearningController.enrollCourse)
);

learningRouter.post(
  '/courses/:id/complete',
  asyncHandler(LearningController.completeCourse)
);

// Dashboard and progress
learningRouter.get(
  '/dashboard',
  asyncHandler(LearningController.getClientDashboard)
);

learningRouter.get(
  '/stats',
  asyncHandler(LearningController.getClientStats)
);

// Quiz endpoints
learningRouter.post(
  '/quizzes/start',
  asyncHandler(LearningController.startQuiz)
);

learningRouter.post(
  '/quizzes/submit',
  asyncHandler(LearningController.submitQuiz)
);

// Certificate endpoints
learningRouter.post(
  '/certificates',
  asyncHandler(LearningController.generateCertificate)
);

// Review endpoints
learningRouter.post(
  '/reviews',
  asyncHandler(LearningController.createReview)
);

export default learningRouter;

import { Router } from 'express';
import CompetitionController from '../controllers/competition.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';
import { asyncHandler } from '../utils/async-handler.js';

const competitionRouter = Router();

competitionRouter.use(authenticate);

// ============================================================================
// COMPETITION ENDPOINTS
// ============================================================================

// Create competition (SUPER_ADMIN, ADMIN, SERVICE_PROVIDER)
competitionRouter.post(
  '/',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(CompetitionController.createCompetition)
);

// Get competition by ID (all authenticated users)
competitionRouter.get(
  '/:id',
  asyncHandler(CompetitionController.getCompetition)
);

// Get competitions by type
competitionRouter.get(
  '/type/:type',
  asyncHandler(CompetitionController.getCompetitionsByType)
);

// Get active competitions
competitionRouter.get(
  '/status/active',
  asyncHandler(CompetitionController.getActiveCompetitions)
);

// Get upcoming competitions
competitionRouter.get(
  '/status/upcoming',
  asyncHandler(CompetitionController.getUpcomingCompetitions)
);

// Get competition stats (SUPER_ADMIN, ADMIN only)
competitionRouter.get(
  '/stats',
  authorize(['SUPER_ADMIN', 'ADMIN']),
  asyncHandler(CompetitionController.getCompetitionStats)
);

// Update competition (SUPER_ADMIN, ADMIN, creator)
competitionRouter.put(
  '/:id',
  authorize(['SUPER_ADMIN', 'ADMIN']),
  asyncHandler(CompetitionController.updateCompetition)
);

// ============================================================================
// PARTICIPANT ENDPOINTS
// ============================================================================

// Join competition (all authenticated users)
competitionRouter.post(
  '/participants/join',
  asyncHandler(CompetitionController.joinCompetition)
);

// Get competition leaderboard (all authenticated users)
competitionRouter.get(
  '/leaderboard',
  asyncHandler(CompetitionController.getCompetitionLeaderboard)
);

// Get top performers (all authenticated users)
competitionRouter.get(
  '/leaderboard/top',
  asyncHandler(CompetitionController.getTopPerformers)
);

// ============================================================================
// LEADERBOARD ENDPOINTS
// ============================================================================

// Get leaderboard by period (all authenticated users)
competitionRouter.get(
  '/leaderboards/period',
  asyncHandler(CompetitionController.getLeaderboardByPeriod)
);

// Get client ranking (all authenticated users)
competitionRouter.get(
  '/leaderboards/ranking',
  asyncHandler(CompetitionController.getClientRanking)
);

// Get top 10 leaderboard (all authenticated users)
competitionRouter.get(
  '/leaderboards/top10',
  asyncHandler(CompetitionController.getTop10Leaderboard)
);

// ============================================================================
// REWARD ENDPOINTS
// ============================================================================

// Award badge (SUPER_ADMIN, ADMIN, SERVICE_PROVIDER)
competitionRouter.post(
  '/rewards/badge',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(CompetitionController.awardBadge)
);

// Award points (SUPER_ADMIN, ADMIN, SERVICE_PROVIDER)
competitionRouter.post(
  '/rewards/points',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(CompetitionController.awardPoints)
);

// Award prize (SUPER_ADMIN, ADMIN, SERVICE_PROVIDER)
competitionRouter.post(
  '/rewards/prize',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(CompetitionController.awardPrize)
);

// Get client rewards (all authenticated users)
competitionRouter.get(
  '/rewards/client/:clientId',
  asyncHandler(CompetitionController.getClientRewards)
);

// Claim prize (CLIENT for own rewards)
competitionRouter.post(
  '/rewards/:rewardId/claim',
  asyncHandler(CompetitionController.claimPrize)
);

// ============================================================================
// ACHIEVEMENT ENDPOINTS
// ============================================================================

// Unlock achievement (SUPER_ADMIN, ADMIN, SERVICE_PROVIDER)
competitionRouter.post(
  '/achievements/unlock',
  authorize(['SUPER_ADMIN', 'ADMIN', 'SERVICE_PROVIDER']),
  asyncHandler(CompetitionController.unlockAchievement)
);

// Get client achievements (all authenticated users)
competitionRouter.get(
  '/achievements/client/:clientId',
  asyncHandler(CompetitionController.getClientAchievements)
);

// Get competition achievements
competitionRouter.get(
  '/achievements/competition',
  asyncHandler(CompetitionController.getCompetitionAchievements)
);

export default competitionRouter;

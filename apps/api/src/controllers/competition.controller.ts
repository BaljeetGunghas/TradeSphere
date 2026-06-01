import { Request, Response, NextFunction } from 'express';
import CompetitionService from '../services/competition.service.js';
import { createLogger } from '../utils/logger.js';
import {
  createCompetitionSchema,
  updateCompetitionSchema,
  joinCompetitionSchema,
  leaderboardQuerySchema,
  awardBadgeSchema,
  awardPointsSchema,
  awardPrizeSchema,
  achievementSchema,
} from '../validators/competition.validator.js';

const logger = createLogger('CompetitionController');

export default class CompetitionController {
  // ============================================================================
  // COMPETITION ENDPOINTS
  // ============================================================================

  static async createCompetition(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createCompetitionSchema.parse(req.body);
      const competition = await CompetitionService.createCompetition({
        ...data,
        createdBy: req.userId,
        competitionStatus: 'DRAFT',
        status: new Date() > data.startDate ? 'ONGOING' : 'UPCOMING',
        tenantId: req.tenantId,
      });

      res.status(201).json({
        success: true,
        data: competition,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCompetition(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const competition = await CompetitionService.getCompetitionById(id, req.tenantId);

      if (!competition) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Competition not found' },
        });
      }

      res.json({
        success: true,
        data: competition,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCompetitionsByType(req: Request, res: Response, next: NextFunction) {
    try {
      const { type, page, limit } = req.query;
      const result = await CompetitionService.getCompetitionsByType(
        type as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getActiveCompetitions(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = req.query;
      const result = await CompetitionService.getActiveCompetitions(
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUpcomingCompetitions(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit } = req.query;
      const result = await CompetitionService.getUpcomingCompetitions(
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateCompetition(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const data = updateCompetitionSchema.parse(req.body);
      const competition = await CompetitionService.getCompetitionById(id, req.tenantId);

      if (!competition) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Competition not found' },
        });
      }

      const updated = await CompetitionService.updateCompetition(id, req.tenantId, data);

      res.json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCompetitionStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await CompetitionService.getCompetitionStats(req.tenantId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================================================
  // PARTICIPANT ENDPOINTS
  // ============================================================================

  static async joinCompetition(req: Request, res: Response, next: NextFunction) {
    try {
      const data = joinCompetitionSchema.parse(req.body);
      const participant = await CompetitionService.joinCompetition(
        data.competitionId,
        data.clientId,
        data.initialCapital,
        req.tenantId
      );

      res.status(201).json({
        success: true,
        data: participant,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCompetitionLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const { competitionId, page, limit } = req.query;
      const result = await CompetitionService.getCompetitionLeaderboard(
        competitionId as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTopPerformers(req: Request, res: Response, next: NextFunction) {
    try {
      const { competitionId, limit } = req.query;
      const data = await CompetitionService.getTopPerformers(
        competitionId as string,
        req.tenantId,
        parseInt(limit as string) || 10
      );

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================================================
  // LEADERBOARD ENDPOINTS
  // ============================================================================

  static async getLeaderboardByPeriod(req: Request, res: Response, next: NextFunction) {
    try {
      const { competitionId, period, page, limit } = leaderboardQuerySchema.parse(req.query);
      const result = await CompetitionService.getLeaderboardByPeriod(
        competitionId,
        period,
        req.tenantId,
        page,
        limit
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page,
          limit,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getClientRanking(req: Request, res: Response, next: NextFunction) {
    try {
      const { competitionId, clientId, period } = req.query;
      const ranking = await CompetitionService.getClientRanking(
        clientId as string,
        competitionId as string,
        period as string,
        req.tenantId
      );

      if (!ranking) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Ranking not found' },
        });
      }

      res.json({
        success: true,
        data: ranking,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTop10Leaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const { competitionId, period } = req.query;
      const data = await CompetitionService.getTop10(
        competitionId as string,
        period as string,
        req.tenantId
      );

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================================================
  // REWARD ENDPOINTS
  // ============================================================================

  static async awardBadge(req: Request, res: Response, next: NextFunction) {
    try {
      const data = awardBadgeSchema.parse(req.body);
      const reward = await CompetitionService.awardBadge(
        data.competitionId,
        data.clientId,
        data.badge,
        req.tenantId
      );

      res.status(201).json({
        success: true,
        data: reward,
      });
    } catch (error) {
      next(error);
    }
  }

  static async awardPoints(req: Request, res: Response, next: NextFunction) {
    try {
      const data = awardPointsSchema.parse(req.body);
      const reward = await CompetitionService.awardPoints(
        data.competitionId,
        data.clientId,
        data.points,
        req.tenantId
      );

      res.status(201).json({
        success: true,
        data: reward,
      });
    } catch (error) {
      next(error);
    }
  }

  static async awardPrize(req: Request, res: Response, next: NextFunction) {
    try {
      const data = awardPrizeSchema.parse(req.body);
      const reward = await CompetitionService.awardPrize(
        data.competitionId,
        data.clientId,
        data,
        req.tenantId
      );

      res.status(201).json({
        success: true,
        data: reward,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getClientRewards(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId, page, limit } = req.query;
      const result = await CompetitionService.getClientRewards(
        clientId as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async claimPrize(req: Request, res: Response, next: NextFunction) {
    try {
      const { rewardId } = req.params;
      const reward = await CompetitionService.claimPrize(rewardId, req.tenantId);

      if (!reward) {
        return res.status(404).json({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Reward not found' },
        });
      }

      res.json({
        success: true,
        data: reward,
      });
    } catch (error) {
      next(error);
    }
  }

  // ============================================================================
  // ACHIEVEMENT ENDPOINTS
  // ============================================================================

  static async unlockAchievement(req: Request, res: Response, next: NextFunction) {
    try {
      const data = achievementSchema.parse(req.body);
      const achievement = await CompetitionService.unlockAchievement(
        data.competitionId,
        data.clientId,
        data,
        req.tenantId
      );

      res.status(201).json({
        success: true,
        data: achievement,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getClientAchievements(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId } = req.params;
      const data = await CompetitionService.getClientAchievements(clientId, req.tenantId);

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCompetitionAchievements(req: Request, res: Response, next: NextFunction) {
    try {
      const { competitionId, clientId, page, limit } = req.query;
      const result = await CompetitionService.getCompetitionAchievements(
        competitionId as string,
        clientId as string,
        req.tenantId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 50
      );

      res.json({
        success: true,
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page as string) || 1,
          limit: parseInt(limit as string) || 50,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

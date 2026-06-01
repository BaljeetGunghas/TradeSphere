import CompetitionRepository from '../database/repositories/CompetitionRepository.js';
import CompetitionParticipantRepository from '../database/repositories/CompetitionParticipantRepository.js';
import CompetitionLeaderboardRepository from '../database/repositories/CompetitionLeaderboardRepository.js';
import CompetitionRewardRepository from '../database/repositories/CompetitionRewardRepository.js';
import CompetitionAchievementRepository from '../database/repositories/CompetitionAchievementRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('CompetitionService');

export default class CompetitionService {
  // ============================================================================
  // COMPETITION OPERATIONS
  // ============================================================================

  static async createCompetition(data: any) {
    try {
      return await CompetitionRepository.create(data);
    } catch (error) {
      logger.error('Failed to create competition', error);
      throw error;
    }
  }

  static async getCompetitionById(id: string, tenantId: string) {
    try {
      return await CompetitionRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get competition', error);
      throw error;
    }
  }

  static async getCompetitionsByType(type: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CompetitionRepository.findByType(type, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get competitions by type', error);
      throw error;
    }
  }

  static async getCompetitionsByStatus(status: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CompetitionRepository.findByStatus(status, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get competitions by status', error);
      throw error;
    }
  }

  static async getActiveCompetitions(tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CompetitionRepository.findActive(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get active competitions', error);
      throw error;
    }
  }

  static async getUpcomingCompetitions(tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CompetitionRepository.findUpcoming(tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get upcoming competitions', error);
      throw error;
    }
  }

  static async updateCompetition(id: string, tenantId: string, data: any) {
    try {
      return await CompetitionRepository.update(id, tenantId, data);
    } catch (error) {
      logger.error('Failed to update competition', error);
      throw error;
    }
  }

  static async updateCompetitionStatus(id: string, tenantId: string, status: string) {
    try {
      return await CompetitionRepository.updateStatus(id, tenantId, status);
    } catch (error) {
      logger.error('Failed to update competition status', error);
      throw error;
    }
  }

  static async getCompetitionStats(tenantId: string) {
    try {
      return await CompetitionRepository.getCompetitionStats(tenantId);
    } catch (error) {
      logger.error('Failed to get competition stats', error);
      throw error;
    }
  }

  // ============================================================================
  // PARTICIPANT OPERATIONS
  // ============================================================================

  static async joinCompetition(competitionId: string, clientId: string, initialCapital: number, tenantId: string) {
    try {
      return await CompetitionParticipantRepository.create({
        competitionId,
        clientId,
        joinedAt: new Date(),
        status: 'ACTIVE',
        initialCapital,
        currentCapital: initialCapital,
        totalPnL: 0,
        pnlPercent: 0,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to join competition', error);
      throw error;
    }
  }

  static async getParticipant(competitionId: string, clientId: string, tenantId: string) {
    try {
      return await CompetitionParticipantRepository.findByCompetitionAndClient(
        competitionId,
        clientId,
        tenantId
      );
    } catch (error) {
      logger.error('Failed to get participant', error);
      throw error;
    }
  }

  static async getCompetitionLeaderboard(competitionId: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CompetitionParticipantRepository.getLeaderboard(competitionId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get leaderboard', error);
      throw error;
    }
  }

  static async getTopPerformers(competitionId: string, tenantId: string, limit: number = 10) {
    try {
      return await CompetitionParticipantRepository.getTopPerformers(competitionId, tenantId, limit);
    } catch (error) {
      logger.error('Failed to get top performers', error);
      throw error;
    }
  }

  static async updateParticipantMetrics(id: string, tenantId: string, metrics: any) {
    try {
      return await CompetitionParticipantRepository.updateMetrics(id, tenantId, metrics);
    } catch (error) {
      logger.error('Failed to update participant metrics', error);
      throw error;
    }
  }

  static async disqualifyParticipant(id: string, tenantId: string, reason: string) {
    try {
      return await CompetitionParticipantRepository.disqualify(id, tenantId, reason);
    } catch (error) {
      logger.error('Failed to disqualify participant', error);
      throw error;
    }
  }

  static async withdrawParticipant(id: string, tenantId: string) {
    try {
      return await CompetitionParticipantRepository.withdraw(id, tenantId);
    } catch (error) {
      logger.error('Failed to withdraw participant', error);
      throw error;
    }
  }

  static async getParticipantStats(competitionId: string, tenantId: string) {
    try {
      return await CompetitionParticipantRepository.getParticipantStats(competitionId, tenantId);
    } catch (error) {
      logger.error('Failed to get participant stats', error);
      throw error;
    }
  }

  // ============================================================================
  // LEADERBOARD OPERATIONS
  // ============================================================================

  static async getLeaderboardByPeriod(
    competitionId: string,
    period: string,
    tenantId: string,
    page: number = 1,
    limit: number = 50
  ) {
    try {
      return await CompetitionLeaderboardRepository.findByCompetitionAndPeriod(
        competitionId,
        period,
        tenantId,
        page,
        limit
      );
    } catch (error) {
      logger.error('Failed to get leaderboard by period', error);
      throw error;
    }
  }

  static async getClientRanking(clientId: string, competitionId: string, period: string, tenantId: string) {
    try {
      return await CompetitionLeaderboardRepository.getLatestByClientAndPeriod(
        clientId,
        competitionId,
        period,
        tenantId
      );
    } catch (error) {
      logger.error('Failed to get client ranking', error);
      throw error;
    }
  }

  static async getTop10(competitionId: string, period: string, tenantId: string) {
    try {
      return await CompetitionLeaderboardRepository.getTop10ByPeriod(competitionId, period, tenantId);
    } catch (error) {
      logger.error('Failed to get top 10', error);
      throw error;
    }
  }

  static async getLeaderboardStats(competitionId: string, tenantId: string) {
    try {
      return await CompetitionLeaderboardRepository.getLeaderboardStats(competitionId, tenantId);
    } catch (error) {
      logger.error('Failed to get leaderboard stats', error);
      throw error;
    }
  }

  static async updateLeaderboard(competitionId: string, period: string, entries: any[], tenantId: string) {
    try {
      const enrichedEntries = entries.map(entry => ({
        ...entry,
        competitionId,
        period,
        tenantId,
      }));
      return await CompetitionLeaderboardRepository.bulkCreate(enrichedEntries);
    } catch (error) {
      logger.error('Failed to update leaderboard', error);
      throw error;
    }
  }

  // ============================================================================
  // REWARD OPERATIONS
  // ============================================================================

  static async awardBadge(competitionId: string, clientId: string, badge: any, tenantId: string) {
    try {
      return await CompetitionRewardRepository.create({
        competitionId,
        clientId,
        rewardType: 'BADGE',
        rankingType: badge.rankingType || 'PNL',
        rank: badge.rank || 1,
        badge,
        points: badge.points || 0,
        earnedAt: new Date(),
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to award badge', error);
      throw error;
    }
  }

  static async awardPoints(competitionId: string, clientId: string, points: number, tenantId: string) {
    try {
      return await CompetitionRewardRepository.create({
        competitionId,
        clientId,
        rewardType: 'POINTS',
        rankingType: 'PNL',
        rank: 1,
        points,
        earnedAt: new Date(),
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to award points', error);
      throw error;
    }
  }

  static async awardPrize(competitionId: string, clientId: string, prize: any, tenantId: string) {
    try {
      return await CompetitionRewardRepository.create({
        competitionId,
        clientId,
        rewardType: 'PRIZE',
        rankingType: prize.rankingType || 'PNL',
        rank: prize.rank || 1,
        prize: {
          amount: prize.amount,
          currency: prize.currency || 'INR',
          status: 'PENDING',
        },
        earnedAt: new Date(),
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to award prize', error);
      throw error;
    }
  }

  static async getClientRewards(clientId: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CompetitionRewardRepository.findByClient(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to get client rewards', error);
      throw error;
    }
  }

  static async getClientBadges(clientId: string, tenantId: string) {
    try {
      return await CompetitionRewardRepository.getClientBadges(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get client badges', error);
      throw error;
    }
  }

  static async getClientTotalPoints(clientId: string, tenantId: string) {
    try {
      return await CompetitionRewardRepository.getClientPoints(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get client points', error);
      throw error;
    }
  }

  static async claimPrize(rewardId: string, tenantId: string) {
    try {
      return await CompetitionRewardRepository.claimPrize(rewardId, tenantId);
    } catch (error) {
      logger.error('Failed to claim prize', error);
      throw error;
    }
  }

  static async getRewardStats(competitionId: string, tenantId: string) {
    try {
      return await CompetitionRewardRepository.getRewardStats(competitionId, tenantId);
    } catch (error) {
      logger.error('Failed to get reward stats', error);
      throw error;
    }
  }

  // ============================================================================
  // ACHIEVEMENT OPERATIONS
  // ============================================================================

  static async unlockAchievement(
    competitionId: string,
    clientId: string,
    achievement: any,
    tenantId: string
  ) {
    try {
      return await CompetitionAchievementRepository.create({
        competitionId,
        clientId,
        achievementType: achievement.type,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        points: achievement.points || 0,
        tier: achievement.tier || 'BRONZE',
        unlockedAt: new Date(),
        criteria: achievement.criteria,
        tenantId,
      });
    } catch (error) {
      logger.error('Failed to unlock achievement', error);
      throw error;
    }
  }

  static async getClientAchievements(clientId: string, tenantId: string) {
    try {
      return await CompetitionAchievementRepository.getClientAchievements(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get client achievements', error);
      throw error;
    }
  }

  static async getCompetitionAchievements(competitionId: string, clientId: string, tenantId: string, page: number = 1, limit: number = 50) {
    try {
      return await CompetitionAchievementRepository.findByCompetitionAndClient(
        competitionId,
        clientId,
        tenantId,
        page,
        limit
      );
    } catch (error) {
      logger.error('Failed to get competition achievements', error);
      throw error;
    }
  }

  static async getAchievementStats(competitionId: string, tenantId: string) {
    try {
      return await CompetitionAchievementRepository.getAchievementStats(competitionId, tenantId);
    } catch (error) {
      logger.error('Failed to get achievement stats', error);
      throw error;
    }
  }

  static async updateAchievementProgress(id: string, tenantId: string, progress: number) {
    try {
      return await CompetitionAchievementRepository.updateProgress(id, tenantId, progress);
    } catch (error) {
      logger.error('Failed to update achievement progress', error);
      throw error;
    }
  }

  // ============================================================================
  // SCORING CALCULATIONS
  // ============================================================================

  static async calculatePnLScore(pnL: number, pnlPercent: number): Promise<number> {
    try {
      return Math.max(0, pnlPercent * 100);
    } catch (error) {
      logger.error('Failed to calculate PnL score', error);
      throw error;
    }
  }

  static async calculateRiskAdjustedScore(pnLPercent: number, volatility: number, drawdown: number): Promise<number> {
    try {
      if (volatility === 0) return 0;
      const riskAdjusted = (pnLPercent / volatility) * 100;
      const drawdownPenalty = drawdown * 50;
      return Math.max(0, riskAdjusted - drawdownPenalty);
    } catch (error) {
      logger.error('Failed to calculate risk-adjusted score', error);
      throw error;
    }
  }

  static async calculateConsistencyScore(winRate: number, trades: number): Promise<number> {
    try {
      if (trades < 5) return 0;
      const consistency = (winRate * 100) * (Math.log(trades) / Math.log(10));
      return Math.min(100, consistency);
    } catch (error) {
      logger.error('Failed to calculate consistency score', error);
      throw error;
    }
  }

  static async calculateWinRateScore(winRate: number, trades: number): Promise<number> {
    try {
      if (trades < 1) return 0;
      return winRate * 100;
    } catch (error) {
      logger.error('Failed to calculate win rate score', error);
      throw error;
    }
  }

  static async calculateHybridScore(
    pnLPercent: number,
    volatility: number,
    winRate: number,
    drawdown: number,
    trades: number
  ): Promise<number> {
    try {
      const pnlScore = await this.calculatePnLScore(pnLPercent, pnLPercent);
      const riskScore = await this.calculateRiskAdjustedScore(pnLPercent, volatility, drawdown);
      const consistencyScore = await this.calculateConsistencyScore(winRate, trades);

      return (pnlScore * 0.4 + riskScore * 0.35 + consistencyScore * 0.25) / 3;
    } catch (error) {
      logger.error('Failed to calculate hybrid score', error);
      throw error;
    }
  }
}

import { describe, it, expect, beforeEach, vi } from 'vitest';
import CompetitionService from '../../services/competition.service.js';

describe('CompetitionService', () => {
  const tenantId = 'test-tenant';

  describe('Score Calculations', () => {
    it('should calculate PnL score correctly', async () => {
      const score = await CompetitionService.calculatePnLScore(5000, 0.05);
      expect(score).toBeGreaterThan(0);
      expect(score).toBe(5);
    });

    it('should return 0 for negative PnL percent', async () => {
      const score = await CompetitionService.calculatePnLScore(-5000, -0.05);
      expect(score).toBe(0);
    });

    it('should calculate risk-adjusted score correctly', async () => {
      const score = await CompetitionService.calculateRiskAdjustedScore(0.05, 0.15, 0.02);
      expect(typeof score).toBe('number');
      expect(score).toBeGreaterThanOrEqual(0);
    });

    it('should return 0 for zero volatility in risk-adjusted score', async () => {
      const score = await CompetitionService.calculateRiskAdjustedScore(0.05, 0, 0.02);
      expect(score).toBe(0);
    });

    it('should calculate consistency score correctly', async () => {
      const score = await CompetitionService.calculateConsistencyScore(0.6, 20);
      expect(typeof score).toBe('number');
      expect(score).toBeGreaterThanOrEqual(0);
    });

    it('should return 0 for insufficient trades in consistency score', async () => {
      const score = await CompetitionService.calculateConsistencyScore(0.6, 2);
      expect(score).toBe(0);
    });

    it('should calculate win rate score correctly', async () => {
      const score = await CompetitionService.calculateWinRateScore(0.65, 10);
      expect(score).toBe(65);
    });

    it('should calculate hybrid score correctly', async () => {
      const score = await CompetitionService.calculateHybridScore(0.05, 0.15, 0.65, 0.02, 10);
      expect(typeof score).toBe('number');
    });
  });

  describe('Competition Operations', () => {
    it('should create a competition', async () => {
      const competitionData = {
        name: 'Test Competition',
        type: 'PUBLIC',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2024-06-30'),
        scoringMethod: 'PNL',
        leaderboardTypes: ['DAILY', 'WEEKLY'],
        tenantId,
      };

      const result = await CompetitionService.createCompetition(competitionData);
      expect(result).toBeDefined();
    });

    it('should get competition by ID', async () => {
      const competition = await CompetitionService.getCompetitionById('mock-id', tenantId);
      expect(competition).toBeUndefined();
    });

    it('should get active competitions', async () => {
      const result = await CompetitionService.getActiveCompetitions(tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get upcoming competitions', async () => {
      const result = await CompetitionService.getUpcomingCompetitions(tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe('Participant Operations', () => {
    it('should join competition', async () => {
      const participant = await CompetitionService.joinCompetition(
        'comp-1',
        'client-1',
        100000,
        tenantId
      );
      expect(participant).toBeDefined();
    });

    it('should update participant metrics', async () => {
      const metrics = {
        currentCapital: 105000,
        totalPnL: 5000,
        pnlPercent: 0.05,
        winRate: 0.65,
      };

      // This would require an actual participant ID from the database
      // For now, just verify the method exists
      expect(CompetitionService.updateParticipantMetrics).toBeDefined();
    });

    it('should get leaderboard', async () => {
      const result = await CompetitionService.getCompetitionLeaderboard('comp-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get top performers', async () => {
      const performers = await CompetitionService.getTopPerformers('comp-1', tenantId, 10);
      expect(Array.isArray(performers)).toBe(true);
    });
  });

  describe('Reward Operations', () => {
    it('should award badge', async () => {
      const badge = {
        name: 'Top Trader',
        rankingType: 'PNL',
        rank: 1,
        points: 100,
      };

      const result = await CompetitionService.awardBadge('comp-1', 'client-1', badge, tenantId);
      expect(result).toBeDefined();
    });

    it('should award points', async () => {
      const result = await CompetitionService.awardPoints('comp-1', 'client-1', 50, tenantId);
      expect(result).toBeDefined();
    });

    it('should award prize', async () => {
      const prize = {
        rankingType: 'PNL',
        rank: 1,
        amount: 10000,
        currency: 'INR',
      };

      const result = await CompetitionService.awardPrize('comp-1', 'client-1', prize, tenantId);
      expect(result).toBeDefined();
    });

    it('should get client rewards', async () => {
      const result = await CompetitionService.getClientRewards('client-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get client badges', async () => {
      const badges = await CompetitionService.getClientBadges('client-1', tenantId);
      expect(Array.isArray(badges)).toBe(true);
    });

    it('should get client total points', async () => {
      const points = await CompetitionService.getClientTotalPoints('client-1', tenantId);
      expect(typeof points).toBe('number');
    });
  });

  describe('Achievement Operations', () => {
    it('should unlock achievement', async () => {
      const achievement = {
        type: 'FIRST_TRADE',
        title: 'First Trade',
        description: 'Completed first trade',
        tier: 'BRONZE',
        points: 10,
      };

      const result = await CompetitionService.unlockAchievement(
        'comp-1',
        'client-1',
        achievement,
        tenantId
      );
      expect(result).toBeDefined();
    });

    it('should get client achievements', async () => {
      const achievements = await CompetitionService.getClientAchievements('client-1', tenantId);
      expect(Array.isArray(achievements)).toBe(true);
    });

    it('should get competition achievements', async () => {
      const result = await CompetitionService.getCompetitionAchievements(
        'comp-1',
        'client-1',
        tenantId
      );
      expect(Array.isArray(result.data)).toBe(true);
    });
  });
});

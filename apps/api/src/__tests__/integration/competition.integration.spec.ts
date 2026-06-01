import { describe, it, expect, beforeEach } from 'vitest';
import CompetitionRepository from '../../database/repositories/CompetitionRepository.js';
import CompetitionParticipantRepository from '../../database/repositories/CompetitionParticipantRepository.js';
import CompetitionLeaderboardRepository from '../../database/repositories/CompetitionLeaderboardRepository.js';
import CompetitionRewardRepository from '../../database/repositories/CompetitionRewardRepository.js';
import CompetitionAchievementRepository from '../../database/repositories/CompetitionAchievementRepository.js';
import CompetitionService from '../../services/competition.service.js';

describe('Competition Integration Tests', () => {
  const tenantId = 'test-tenant';
  const mockCompetitionData = {
    name: 'Q2 Trading Championship',
    type: 'PUBLIC',
    competitionStatus: 'ACTIVE',
    createdBy: 'admin-1',
    startDate: new Date('2024-06-01'),
    endDate: new Date('2024-06-30'),
    minParticipants: 50,
    maxParticipants: 1000,
    prizePool: 500000,
    scoringMethod: 'PNL',
    leaderboardTypes: ['DAILY', 'WEEKLY', 'MONTHLY'],
    status: 'ONGOING',
    participantCount: 0,
    totalPrizePool: 0,
    tenantId,
  };

  describe('Competition Repository Operations', () => {
    it('should create and retrieve a competition', async () => {
      const competition = await CompetitionRepository.create(mockCompetitionData);
      expect(competition).toBeDefined();
      expect(competition.name).toBe('Q2 Trading Championship');
    });

    it('should find active competitions', async () => {
      const result = await CompetitionRepository.findActive(tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should find upcoming competitions', async () => {
      const result = await CompetitionRepository.findUpcoming(tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get competition stats', async () => {
      const stats = await CompetitionRepository.getCompetitionStats(tenantId);
      expect(stats).toBeDefined();
    });

    it('should update competition', async () => {
      const created = await CompetitionRepository.create(mockCompetitionData);
      const updated = await CompetitionRepository.update(created._id.toString(), tenantId, {
        name: 'Updated Championship',
      });

      expect(updated?.name).toBe('Updated Championship');
    });

    it('should update competition status', async () => {
      const created = await CompetitionRepository.create(mockCompetitionData);
      const updated = await CompetitionRepository.updateStatus(created._id.toString(), tenantId, 'CLOSED');

      expect(updated?.competitionStatus).toBe('CLOSED');
    });

    it('should increment participants', async () => {
      const created = await CompetitionRepository.create(mockCompetitionData);
      const updated = await CompetitionRepository.incrementParticipants(created._id.toString(), tenantId, 1);

      expect(updated?.participantCount).toBe(1);
    });
  });

  describe('Competition Participant Repository Operations', () => {
    it('should create participant', async () => {
      const participant = await CompetitionParticipantRepository.create({
        competitionId: 'comp-1',
        clientId: 'client-1',
        joinedAt: new Date(),
        status: 'ACTIVE',
        initialCapital: 100000,
        currentCapital: 100000,
        tenantId,
      });

      expect(participant).toBeDefined();
      expect(participant.status).toBe('ACTIVE');
    });

    it('should find participant by competition and client', async () => {
      const created = await CompetitionParticipantRepository.create({
        competitionId: 'comp-1',
        clientId: 'client-1',
        joinedAt: new Date(),
        status: 'ACTIVE',
        initialCapital: 100000,
        currentCapital: 100000,
        tenantId,
      });

      const found = await CompetitionParticipantRepository.findByCompetitionAndClient(
        'comp-1',
        'client-1',
        tenantId
      );

      expect(found).toBeDefined();
    });

    it('should get leaderboard', async () => {
      const result = await CompetitionParticipantRepository.getLeaderboard('comp-1', tenantId);
      expect(Array.isArray(result.data)).toBe(true);
    });

    it('should get top performers', async () => {
      const performers = await CompetitionParticipantRepository.getTopPerformers('comp-1', tenantId, 10);
      expect(Array.isArray(performers)).toBe(true);
    });

    it('should update metrics', async () => {
      const created = await CompetitionParticipantRepository.create({
        competitionId: 'comp-1',
        clientId: 'client-1',
        joinedAt: new Date(),
        status: 'ACTIVE',
        initialCapital: 100000,
        currentCapital: 100000,
        tenantId,
      });

      const updated = await CompetitionParticipantRepository.updateMetrics(
        created._id.toString(),
        tenantId,
        {
          currentCapital: 105000,
          totalPnL: 5000,
          pnlPercent: 0.05,
          winRate: 0.65,
        }
      );

      expect(updated?.currentCapital).toBe(105000);
      expect(updated?.totalPnL).toBe(5000);
    });

    it('should disqualify participant', async () => {
      const created = await CompetitionParticipantRepository.create({
        competitionId: 'comp-1',
        clientId: 'client-1',
        joinedAt: new Date(),
        status: 'ACTIVE',
        initialCapital: 100000,
        currentCapital: 100000,
        tenantId,
      });

      const disqualified = await CompetitionParticipantRepository.disqualify(
        created._id.toString(),
        tenantId,
        'Violated trading rules'
      );

      expect(disqualified?.status).toBe('DISQUALIFIED');
      expect(disqualified?.disqualificationReason).toBe('Violated trading rules');
    });
  });

  describe('Competition Leaderboard Repository Operations', () => {
    it('should create leaderboard entry', async () => {
      const entry = await CompetitionLeaderboardRepository.create({
        competitionId: 'comp-1',
        period: 'DAILY',
        date: new Date(),
        periodStart: new Date(),
        periodEnd: new Date(),
        rank: 1,
        clientId: 'client-1',
        pnL: 5000,
        pnlPercent: 0.05,
        score: 95,
        tenantId,
      });

      expect(entry).toBeDefined();
      expect(entry.rank).toBe(1);
    });

    it('should get top 10', async () => {
      const top10 = await CompetitionLeaderboardRepository.getTop10ByPeriod('comp-1', 'DAILY', tenantId);
      expect(Array.isArray(top10)).toBe(true);
    });

    it('should get leaderboard stats', async () => {
      const stats = await CompetitionLeaderboardRepository.getLeaderboardStats('comp-1', tenantId);
      expect(Array.isArray(stats)).toBe(true);
    });

    it('should bulk create entries', async () => {
      const entries = [
        {
          competitionId: 'comp-1',
          period: 'DAILY',
          date: new Date(),
          periodStart: new Date(),
          periodEnd: new Date(),
          rank: 1,
          clientId: 'client-1',
          pnL: 5000,
          pnlPercent: 0.05,
          score: 95,
          tenantId,
        },
        {
          competitionId: 'comp-1',
          period: 'DAILY',
          date: new Date(),
          periodStart: new Date(),
          periodEnd: new Date(),
          rank: 2,
          clientId: 'client-2',
          pnL: 3000,
          pnlPercent: 0.03,
          score: 85,
          tenantId,
        },
      ];

      const created = await CompetitionLeaderboardRepository.bulkCreate(entries);
      expect(created.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Competition Reward Repository Operations', () => {
    it('should create reward', async () => {
      const reward = await CompetitionRewardRepository.create({
        competitionId: 'comp-1',
        clientId: 'client-1',
        rewardType: 'BADGE',
        rankingType: 'PNL',
        rank: 1,
        badge: {
          name: 'Champion',
          icon: 'trophy',
        },
        points: 100,
        earnedAt: new Date(),
        tenantId,
      });

      expect(reward).toBeDefined();
      expect(reward.rewardType).toBe('BADGE');
    });

    it('should get client badges', async () => {
      const badges = await CompetitionRewardRepository.getClientBadges('client-1', tenantId);
      expect(Array.isArray(badges)).toBe(true);
    });

    it('should get client points', async () => {
      const points = await CompetitionRewardRepository.getClientPoints('client-1', tenantId);
      expect(typeof points).toBe('number');
    });

    it('should get reward stats', async () => {
      const stats = await CompetitionRewardRepository.getRewardStats('comp-1', tenantId);
      expect(Array.isArray(stats)).toBe(true);
    });
  });

  describe('Competition Achievement Repository Operations', () => {
    it('should create achievement', async () => {
      const achievement = await CompetitionAchievementRepository.create({
        competitionId: 'comp-1',
        clientId: 'client-1',
        achievementType: 'FIRST_TRADE',
        title: 'First Trade',
        tier: 'BRONZE',
        points: 10,
        unlockedAt: new Date(),
        tenantId,
      });

      expect(achievement).toBeDefined();
      expect(achievement.title).toBe('First Trade');
    });

    it('should get client achievements', async () => {
      const achievements = await CompetitionAchievementRepository.getClientAchievements('client-1', tenantId);
      expect(Array.isArray(achievements)).toBe(true);
    });

    it('should get achievement stats', async () => {
      const stats = await CompetitionAchievementRepository.getAchievementStats('comp-1', tenantId);
      expect(Array.isArray(stats)).toBe(true);
    });

    it('should update progress', async () => {
      const created = await CompetitionAchievementRepository.create({
        competitionId: 'comp-1',
        clientId: 'client-1',
        achievementType: 'CONSISTENCY',
        title: 'Consistent Performer',
        tier: 'SILVER',
        points: 50,
        progress: 0,
        progressTarget: 100,
        unlockedAt: new Date(),
        tenantId,
      });

      const updated = await CompetitionAchievementRepository.updateProgress(
        created._id.toString(),
        tenantId,
        50
      );

      expect(updated?.progress).toBe(50);
    });
  });

  describe('Competition Service Integration', () => {
    it('should calculate PnL score', async () => {
      const score = await CompetitionService.calculatePnLScore(5000, 0.05);
      expect(score).toBe(5);
    });

    it('should calculate risk-adjusted score', async () => {
      const score = await CompetitionService.calculateRiskAdjustedScore(0.05, 0.15, 0.02);
      expect(typeof score).toBe('number');
      expect(score).toBeGreaterThanOrEqual(0);
    });

    it('should calculate consistency score', async () => {
      const score = await CompetitionService.calculateConsistencyScore(0.6, 20);
      expect(typeof score).toBe('number');
    });

    it('should calculate hybrid score', async () => {
      const score = await CompetitionService.calculateHybridScore(0.05, 0.15, 0.65, 0.02, 10);
      expect(typeof score).toBe('number');
    });
  });
});

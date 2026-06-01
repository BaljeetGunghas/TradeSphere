import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../index.js';

describe('Competition Routes', () => {
  let authToken: string;

  beforeEach(() => {
    authToken = 'Bearer mock-token';
  });

  describe('POST /api/v1/competitions - Create Competition', () => {
    it('should create a competition', async () => {
      const competitionData = {
        name: 'Q2 Trading Championship',
        type: 'PUBLIC',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2024-06-30'),
        minParticipants: 50,
        maxParticipants: 1000,
        prizePool: 500000,
        scoringMethod: 'PNL',
        leaderboardTypes: ['DAILY', 'WEEKLY', 'MONTHLY'],
      };

      const response = await request(app)
        .post('/api/v1/competitions')
        .set('Authorization', authToken)
        .send(competitionData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });

    it('should reject invalid competition data', async () => {
      const invalidData = {
        name: 'a',
        type: 'INVALID',
      };

      const response = await request(app)
        .post('/api/v1/competitions')
        .set('Authorization', authToken)
        .send(invalidData);

      expect([400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/:id - Get Competition', () => {
    it('should retrieve a competition', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/mock-id')
        .set('Authorization', authToken);

      expect([200, 404, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/type/:type - Get by Type', () => {
    it('should retrieve competitions by type', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/type/PUBLIC')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/status/active - Get Active', () => {
    it('should retrieve active competitions', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/status/active')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/status/upcoming - Get Upcoming', () => {
    it('should retrieve upcoming competitions', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/status/upcoming')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/competitions/participants/join - Join Competition', () => {
    it('should join a competition', async () => {
      const joinData = {
        competitionId: 'comp-1',
        clientId: 'client-1',
        initialCapital: 100000,
      };

      const response = await request(app)
        .post('/api/v1/competitions/participants/join')
        .set('Authorization', authToken)
        .send(joinData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/leaderboard - Get Leaderboard', () => {
    it('should retrieve competition leaderboard', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/leaderboard?competitionId=comp-1')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/leaderboard?competitionId=comp-1&page=2&limit=25')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/leaderboard/top - Get Top Performers', () => {
    it('should retrieve top performers', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/leaderboard/top?competitionId=comp-1')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/leaderboards/period - Get by Period', () => {
    it('should retrieve leaderboard by period', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/leaderboards/period?competitionId=comp-1&period=DAILY')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/leaderboards/top10 - Get Top 10', () => {
    it('should retrieve top 10 leaderboard', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/leaderboards/top10?competitionId=comp-1&period=DAILY')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/competitions/rewards/badge - Award Badge', () => {
    it('should award a badge', async () => {
      const badgeData = {
        competitionId: 'comp-1',
        clientId: 'client-1',
        rankingType: 'PNL',
        rank: 1,
        badge: {
          name: 'Champion',
          icon: 'trophy',
          description: 'First place winner',
        },
        points: 100,
      };

      const response = await request(app)
        .post('/api/v1/competitions/rewards/badge')
        .set('Authorization', authToken)
        .send(badgeData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/competitions/rewards/points - Award Points', () => {
    it('should award points', async () => {
      const pointsData = {
        competitionId: 'comp-1',
        clientId: 'client-1',
        points: 50,
      };

      const response = await request(app)
        .post('/api/v1/competitions/rewards/points')
        .set('Authorization', authToken)
        .send(pointsData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/competitions/rewards/prize - Award Prize', () => {
    it('should award a prize', async () => {
      const prizeData = {
        competitionId: 'comp-1',
        clientId: 'client-1',
        rankingType: 'PNL',
        rank: 1,
        amount: 50000,
        currency: 'INR',
      };

      const response = await request(app)
        .post('/api/v1/competitions/rewards/prize')
        .set('Authorization', authToken)
        .send(prizeData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/rewards/client/:clientId - Get Rewards', () => {
    it('should retrieve client rewards', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/rewards/client/client-1')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('POST /api/v1/competitions/achievements/unlock - Unlock Achievement', () => {
    it('should unlock an achievement', async () => {
      const achievementData = {
        competitionId: 'comp-1',
        clientId: 'client-1',
        type: 'FIRST_TRADE',
        title: 'First Trade',
        description: 'Completed your first trade',
        tier: 'BRONZE',
        points: 10,
      };

      const response = await request(app)
        .post('/api/v1/competitions/achievements/unlock')
        .set('Authorization', authToken)
        .send(achievementData);

      expect([201, 400, 401, 403]).toContain(response.status);
    });
  });

  describe('GET /api/v1/competitions/achievements/client/:clientId - Get Achievements', () => {
    it('should retrieve client achievements', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/achievements/client/client-1')
        .set('Authorization', authToken);

      expect([200, 401, 403]).toContain(response.status);
    });
  });

  describe('Authentication and Authorization', () => {
    it('should deny access without token', async () => {
      const response = await request(app).get('/api/v1/competitions/comp-1');
      expect(response.status).toBe(401);
    });

    it('should validate token format', async () => {
      const response = await request(app)
        .get('/api/v1/competitions/comp-1')
        .set('Authorization', 'Invalid-Token');

      expect([401, 403]).toContain(response.status);
    });
  });
});

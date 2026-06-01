import { Job } from 'bullmq';
import { createLogger } from '../../utils/logger.js';
import CompetitionParticipantRepository from '../../database/repositories/CompetitionParticipantRepository.js';
import CompetitionLeaderboardRepository from '../../database/repositories/CompetitionLeaderboardRepository.js';
import CompetitionRepository from '../../database/repositories/CompetitionRepository.js';

const logger = createLogger('CompetitionScoringJob');

export interface CompetitionScoringData {
  competitionId: string;
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';
  tenantId: string;
}

export async function competitionScoringProcessor(job: Job<CompetitionScoringData>): Promise<any> {
  try {
    const { competitionId, period, tenantId } = job.data;

    logger.info(`Processing competition scoring: ${competitionId}`, {
      period,
    });

    await job.updateProgress(20);

    const competition = await CompetitionRepository.findById(competitionId, tenantId);
    if (!competition) {
      throw new Error('Competition not found');
    }

    await job.updateProgress(40);

    const participants = await CompetitionParticipantRepository.findByCompetition(competitionId, tenantId);

    await job.updateProgress(50);

    const scores = await calculateScores(participants, competition.scoringMethod);

    await job.updateProgress(70);

    const sortedScores = scores.sort((a, b) => b.score - a.score);

    const leaderboard = await CompetitionLeaderboardRepository.create({
      competitionId,
      period,
      date: new Date(),
      entries: sortedScores.map((entry, index) => ({
        rank: index + 1,
        participantId: entry.participantId,
        score: entry.score,
        pnl: entry.pnl,
        portfolioValue: entry.portfolioValue,
        metadata: entry.metadata,
      })),
      tenantId,
    });

    await job.updateProgress(85);

    logger.info(`Competition scoring completed: ${competitionId}`, {
      period,
      participantCount: sortedScores.length,
      topScore: sortedScores[0]?.score,
    });

    await job.updateProgress(100);

    return {
      success: true,
      competitionId,
      period,
      leaderboardId: leaderboard._id,
      participantCount: sortedScores.length,
    };
  } catch (error) {
    logger.error(`Competition scoring failed: ${job.data.competitionId}`, error);
    throw error;
  }
}

async function calculateScores(
  participants: any[],
  scoringMethod: string
): Promise<any[]> {
  switch (scoringMethod) {
    case 'PNL':
      return participants.map(p => ({
        participantId: p._id,
        score: p.pnl || 0,
        pnl: p.pnl,
        portfolioValue: p.portfolioValue,
        metadata: { method: 'PNL' },
      }));

    case 'RETURN':
      return participants.map(p => ({
        participantId: p._id,
        score: ((p.pnl || 0) / (p.investedCapital || 1)) * 100,
        pnl: p.pnl,
        portfolioValue: p.portfolioValue,
        metadata: { method: 'RETURN' },
      }));

    case 'RISK_ADJUSTED':
      return participants.map(p => {
        const riskScore = p.riskMetrics?.riskScore || 1;
        const pnlScore = (p.pnl || 0) / Math.max(riskScore, 0.1);
        return {
          participantId: p._id,
          score: pnlScore,
          pnl: p.pnl,
          portfolioValue: p.portfolioValue,
          metadata: { method: 'RISK_ADJUSTED', riskScore },
        };
      });

    case 'CONSISTENCY':
      return participants.map(p => ({
        participantId: p._id,
        score: (p.winRate || 0) * (p.pnl || 0),
        pnl: p.pnl,
        portfolioValue: p.portfolioValue,
        metadata: { method: 'CONSISTENCY', winRate: p.winRate },
      }));

    case 'HYBRID':
      return participants.map(p => {
        const pnlComponent = (p.pnl || 0) * 0.4;
        const returnComponent = ((p.pnl || 0) / (p.investedCapital || 1)) * 100 * 0.3;
        const riskScore = p.riskMetrics?.riskScore || 1;
        const riskComponent = ((p.pnl || 0) / Math.max(riskScore, 0.1)) * 0.3;
        const totalScore = pnlComponent + returnComponent + riskComponent;

        return {
          participantId: p._id,
          score: totalScore,
          pnl: p.pnl,
          portfolioValue: p.portfolioValue,
          metadata: { method: 'HYBRID', pnlComponent, returnComponent, riskComponent },
        };
      });

    default:
      return participants.map(p => ({
        participantId: p._id,
        score: p.pnl || 0,
        pnl: p.pnl,
        portfolioValue: p.portfolioValue,
        metadata: { method: 'PNL' },
      }));
  }
}

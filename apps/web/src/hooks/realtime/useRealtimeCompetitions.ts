'use client';

import { useEffect, useState, useCallback } from 'react';
import { socketManager, CompetitionRankingPayload, CompetitionScorePayload } from '@/lib/socket';
import { useSocket } from '@/context/SocketContext';

interface Ranking {
  rank: number;
  userId: string;
  username: string;
  score: number;
  portfolioValue: number;
  returns: number;
}

interface CompetitionUpdate {
  competitionId: string;
  rankings: Ranking[];
  timestamp: string;
}

interface UserScore {
  userId: string;
  score: number;
  rank: number;
  timestamp: string;
}

export function useRealtimeCompetitions(competitionId: string | null) {
  const [competition, setCompetition] = useState<CompetitionUpdate | null>(null);
  const [userScore, setUserScore] = useState<UserScore | null>(null);
  const [rankingHistory, setRankingHistory] = useState<Ranking[]>([]);
  const { isConnected } = useSocket();

  useEffect(() => {
    if (!isConnected || !competitionId) {
      return;
    }

    socketManager.subscribeToCompetition(competitionId);

    const handleRankingUpdated = (payload: CompetitionRankingPayload) => {
      console.log('Competition ranking updated:', payload);
      setCompetition({
        competitionId: payload.competitionId,
        rankings: payload.rankings,
        timestamp: payload.timestamp,
      });
      setRankingHistory(payload.rankings);
    };

    const handleScoreUpdated = (payload: CompetitionScorePayload) => {
      console.log('Competition score updated:', payload);
      setUserScore({
        userId: payload.userId,
        score: payload.score,
        rank: payload.rank,
        timestamp: payload.timestamp,
      });
    };

    const unsubRanking = socketManager.on(
      'competition:ranking_updated',
      handleRankingUpdated
    );
    const unsubScore = socketManager.on('competition:score_updated', handleScoreUpdated);

    return () => {
      unsubRanking();
      unsubScore();
      socketManager.unsubscribeFromCompetition(competitionId);
    };
  }, [isConnected, competitionId]);

  const getUserRank = useCallback(() => {
    if (!rankingHistory || userScore?.userId === undefined) {
      return null;
    }

    const userRanking = rankingHistory.find((r) => r.userId === userScore.userId);
    return userRanking || null;
  }, [rankingHistory, userScore]);

  const getTopRankings = useCallback((limit = 10) => {
    return rankingHistory.slice(0, limit);
  }, [rankingHistory]);

  return {
    competition,
    userScore,
    rankingHistory,
    getUserRank,
    getTopRankings,
  };
}

'use client';

import React from 'react';
import { Trophy } from 'lucide-react';
import { useRealtimeCompetitions } from '@/hooks/realtime';
import { useSocket } from '@/context/SocketContext';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { formatCurrency, formatPercent } from '@/lib/utils';

interface RealtimeCompetitionRankingProps {
  competitionId: string | null;
  limit?: number;
}

export function RealtimeCompetitionRanking({
  competitionId,
  limit = 10,
}: RealtimeCompetitionRankingProps) {
  const { rankingHistory, userScore } = useRealtimeCompetitions(competitionId);
  const { isConnected } = useSocket();

  const topRankings = rankingHistory.slice(0, limit);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy size={18} />
          Competition Rankings
          {isConnected && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>}
        </CardTitle>
      </CardHeader>
      <CardBody>
        {topRankings.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">
              {isConnected ? 'No rankings available' : 'Connecting to real-time updates...'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {topRankings.map((ranking, index) => {
              const isCurrentUser = userScore && ranking.userId === userScore.userId;

              return (
                <div
                  key={`${ranking.userId}-${index}`}
                  className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                    isCurrentUser
                      ? 'bg-primary-100 dark:bg-primary-900/30 border border-primary-300 dark:border-primary-800'
                      : 'bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        ranking.rank === 1
                          ? 'bg-yellow-400 text-white'
                          : ranking.rank === 2
                          ? 'bg-gray-400 text-white'
                          : ranking.rank === 3
                          ? 'bg-orange-400 text-white'
                          : 'bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white'
                      }`}
                    >
                      {ranking.rank}
                    </div>

                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {ranking.username}
                        {isCurrentUser && <span className="text-xs text-primary-600 ml-1">(You)</span>}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Score: {ranking.score.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      {formatCurrency(ranking.portfolioValue)}
                    </p>
                    <p className={`text-xs ${
                      ranking.returns >= 0
                        ? 'text-success-600 dark:text-success-400'
                        : 'text-danger-600 dark:text-danger-400'
                    }`}>
                      {ranking.returns >= 0 ? '+' : ''}{formatPercent(ranking.returns, 1)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

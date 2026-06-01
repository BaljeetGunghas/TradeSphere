'use client';

import React from 'react';
import { Briefcase, TrendingUp, TrendingDown } from 'lucide-react';
import { useRealtimePortfolio } from '@/hooks/realtime';
import { formatCurrency, formatPercent, cn } from '@/lib/utils';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';

interface RealtimePortfolioCardProps {
  portfolioId: string | null;
  portfolioName?: string;
}

export function RealtimePortfolioCard({
  portfolioId,
  portfolioName = 'Portfolio',
}: RealtimePortfolioCardProps) {
  const { portfolio } = useRealtimePortfolio(portfolioId);

  if (!portfolio) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase size={18} />
            {portfolioName}
          </CardTitle>
        </CardHeader>
        <CardBody className="text-center py-8 text-gray-500 dark:text-gray-400">
          Connecting to real-time updates...
        </CardBody>
      </Card>
    );
  }

  const isGain = portfolio.gainLoss >= 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase size={18} />
          {portfolioName}
        </CardTitle>
      </CardHeader>
      <CardBody className="space-y-4">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Market Value</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(portfolio.marketValue)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div
            className={cn(
              'p-3 rounded-lg',
              isGain
                ? 'bg-success-100 dark:bg-success-900/30'
                : 'bg-danger-100 dark:bg-danger-900/30'
            )}
          >
            <div className="flex items-center gap-2 mb-1">
              {isGain ? (
                <TrendingUp size={16} className="text-success-600 dark:text-success-400" />
              ) : (
                <TrendingDown size={16} className="text-danger-600 dark:text-danger-400" />
              )}
              <p className="text-xs text-gray-600 dark:text-gray-400">Gain/Loss</p>
            </div>
            <p
              className={cn(
                'text-lg font-semibold',
                isGain
                  ? 'text-success-700 dark:text-success-400'
                  : 'text-danger-700 dark:text-danger-400'
              )}
            >
              {isGain ? '+' : '-'}{formatCurrency(Math.abs(portfolio.gainLoss))}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700/50">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Return %</p>
            <p
              className={cn(
                'text-lg font-semibold',
                isGain
                  ? 'text-success-700 dark:text-success-400'
                  : 'text-danger-700 dark:text-danger-400'
              )}
            >
              {isGain ? '+' : '-'}{formatPercent(Math.abs(portfolio.gainLossPercent), 2)}
            </p>
          </div>
        </div>

        <div className="text-xs text-gray-500 dark:text-gray-400">
          Updated: {new Date(portfolio.updatedAt).toLocaleTimeString()}
        </div>
      </CardBody>
    </Card>
  );
}

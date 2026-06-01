export interface Leaderboard {
  rank: number;
  userId: string;
  userName: string;
  portfolioId: string;
  portfolioName: string;
  totalReturn: number;
  totalReturnPercent: number;
  capital: number;
  followers: number;
}

export interface LeaderboardRequest {
  period: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';
  limit?: number;
  offset?: number;
}

export interface LeaderboardResponse {
  leaderboard: Leaderboard[];
  total: number;
  userRank?: number;
}

export interface PerformanceMetrics {
  totalReturn: number;
  totalReturnPercent: number;
  annualizedReturn: number;
  volatility: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  calmarRatio: number;
  winRate: number;
  profitFactor: number;
}

export interface PortfolioAnalytics {
  portfolioId: string;
  period: string;
  metrics: PerformanceMetrics;
  allocation: Array<{
    symbol: string;
    value: number;
    percent: number;
  }>;
  dailyReturns: Array<{
    date: string;
    return: number;
  }>;
  trades: {
    total: number;
    profitable: number;
    unprofitable: number;
    breakeven: number;
    averageGain: number;
    averageLoss: number;
  };
}

export interface UserAnalytics {
  userId: string;
  totalPortfolios: number;
  totalCapital: number;
  totalInvested: number;
  bestPerformer: {
    portfolioId: string;
    portfolioName: string;
    return: number;
  };
  overallMetrics: PerformanceMetrics;
  totalFollowers: number;
  totalFollowing: number;
}

export interface CompetitionAnalytics {
  competitionId: string;
  totalParticipants: number;
  activePortfolios: number;
  averageReturn: number;
  highestReturn: number;
  lowestReturn: number;
  topPerformers: Leaderboard[];
  prizePool: number;
}

export interface GetAnalyticsRequest {
  portfolioId?: string;
  userId?: string;
  competitionId?: string;
  period?: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';
}

export interface AnalyticsComparison {
  portfolio1: {
    portfolioId: string;
    name: string;
    metrics: PerformanceMetrics;
  };
  portfolio2: {
    portfolioId: string;
    name: string;
    metrics: PerformanceMetrics;
  };
  difference: {
    return: number;
    volatility: number;
    sharpeRatio: number;
  };
}

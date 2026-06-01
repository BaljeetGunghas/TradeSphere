export class AnalyticsSnapshotResponse {
  _id!: string;
  clientId?: string;
  portfolioId?: string;
  date!: Date;
  period!: string;
  capital!: number;
  marketValue!: number;
  totalPnL!: number;
  returnPercentage!: number;
  xirr!: number;
  cagr!: number;
  sharpeRatio!: number;
  sortinoRatio!: number;
  beta!: number;
  alpha!: number;
  maxDrawdown!: number;
  volatility!: number;
  winRate!: number;
  profitFactor!: number;
  totalTrades!: number;
  riskScore!: number;
}

export class LeaderboardResponse {
  _id!: string;
  leaderboardType!: string;
  period!: string;
  rank!: number;
  clientId?: string;
  providerId?: string;
  score!: number;
  returnPercentage!: number;
  riskAdjustedReturn!: number;
  consistencyScore!: number;
  winRate!: number;
  sharpeRatio!: number;
  rankChange?: number;
}

export class ClientAnalyticsResponse {
  portfolio!: any;
  holdings!: number;
  totalInvested!: number;
  marketValue!: number;
  totalPnL!: number;
  returnPercentage!: number;
  trades!: number;
  winRate!: number;
  profitFactor!: number;
}

export class ProviderAnalyticsResponse {
  totalClients!: number;
  totalCapital!: number;
  totalMarketValue!: number;
  totalPnL!: number;
  avgReturn!: number;
  avgPerPortfolio!: number;
  portfolios!: any[];
}

export class PortfolioAnalyticsResponse {
  portfolio!: any;
  holdings!: number;
  sectorAllocation!: any[];
  topGainers!: any[];
  topLosers!: any[];
  metrics!: any;
}

export class PerformanceAnalyticsResponse {
  portfolio!: any;
  metrics!: any;
  snapshots!: AnalyticsSnapshotResponse[];
  trend!: {
    xirr: number;
    cagr: number;
    sharpeRatio: number;
    sortinoRatio: number;
    volatility: number;
  };
}

export class RiskAnalyticsResponse {
  riskScore!: number;
  maxDrawdown!: number;
  avgDrawdown!: number;
  volatility!: number;
  beta!: number;
  sharpeRatio!: number;
}

export class ComparisonResponse {
  period1!: {
    label: string;
    avgReturn: number;
    records: number;
  };
  period2!: {
    label: string;
    avgReturn: number;
    records: number;
  };
  improvement!: number;
}

export class CreateCompetitionRequest {
  name: string;
  description?: string;
  type: 'PUBLIC' | 'PRIVATE' | 'PROVIDER' | 'COMPANY_WIDE';
  startDate: Date;
  endDate: Date;
  minParticipants?: number;
  maxParticipants?: number;
  entryFee?: number;
  prizePool?: number;
  scoringMethod?: 'PNL' | 'RISK_ADJUSTED' | 'CONSISTENCY' | 'WIN_RATE' | 'HYBRID';
  leaderboardTypes?: ('DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY')[];
  allowedInstruments?: string[];
  allowedOrderTypes?: string[];
  restrictions?: Record<string, any>;
  invitedClientIds?: string[];
  metadata?: Record<string, any>;
}

export class CompetitionResponse {
  _id: string;
  name: string;
  description?: string;
  type: string;
  competitionStatus: string;
  createdBy: string;
  providerId?: string;
  startDate: Date;
  endDate: Date;
  minParticipants?: number;
  maxParticipants?: number;
  entryFee?: number;
  prizePool?: number;
  scoringMethod: string;
  leaderboardTypes: string[];
  participantCount: number;
  totalPrizePool: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export class CompetitionParticipantResponse {
  _id: string;
  competitionId: string;
  clientId: string;
  joinedAt: Date;
  status: string;
  initialCapital: number;
  currentCapital: number;
  totalPnL: number;
  pnlPercent: number;
  riskScore: number;
  consistency: number;
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  profitFactor: number;
  maxDrawdown: number;
  lastTradeTime?: Date;
}

export class LeaderboardEntryResponse {
  _id: string;
  competitionId: string;
  period: string;
  date: Date;
  rank: number;
  clientId: string;
  pnL: number;
  pnlPercent: number;
  riskAdjustedReturn: number;
  consistency: number;
  winRate: number;
  trades: number;
  sharpeRatio: number;
  maxDrawdown: number;
  score: number;
  badges: string[];
  points: number;
}

export class CompetitionRewardResponse {
  _id: string;
  competitionId: string;
  clientId: string;
  rewardType: string;
  rankingType: string;
  rank: number;
  badge?: {
    name: string;
    icon?: string;
    description?: string;
  };
  points: number;
  prize?: {
    amount: number;
    currency?: string;
    status: string;
  };
  earnedAt: Date;
}

export class CompetitionAchievementResponse {
  _id: string;
  competitionId: string;
  clientId: string;
  achievementType: string;
  title: string;
  description?: string;
  icon?: string;
  points: number;
  tier: string;
  unlockedAt: Date;
  progress?: number;
  progressTarget?: number;
}

export class CompetitionStatsResponse {
  totalCompetitions: number;
  activeCompetitions: number;
  totalParticipants: number;
  totalPrizePool: number;
  avgPrizePool: number;
}

export class ParticipantStatsResponse {
  totalParticipants: number;
  avgPnL: number;
  maxPnL: number;
  minPnL: number;
  avgWinRate: number;
  totalTrades: number;
  avgTrades: number;
}

export class LeaderboardStatsResponse {
  period: string;
  totalEntries: number;
  avgPnL: number;
  avgWinRate: number;
  maxScore: number;
  minScore: number;
}

export class JoinCompetitionRequest {
  competitionId: string;
  clientId: string;
  initialCapital: number;
}

export class AwardBadgeRequest {
  competitionId: string;
  clientId: string;
  rankingType: 'PNL' | 'RISK_ADJUSTED' | 'CONSISTENCY' | 'WIN_RATE';
  rank: number;
  badge: {
    name: string;
    icon?: string;
    description?: string;
  };
  points?: number;
}

export class AwardPointsRequest {
  competitionId: string;
  clientId: string;
  points: number;
}

export class AwardPrizeRequest {
  competitionId: string;
  clientId: string;
  rankingType: 'PNL' | 'RISK_ADJUSTED' | 'CONSISTENCY' | 'WIN_RATE';
  rank: number;
  amount: number;
  currency?: string;
}

export class UnlockAchievementRequest {
  competitionId: string;
  clientId: string;
  type:
    | 'FIRST_TRADE'
    | 'PROFIT_TARGET'
    | 'LOSS_CONTROL'
    | 'STREAK'
    | 'VOLUME'
    | 'CONSISTENCY'
    | 'RISK_MANAGEMENT'
    | 'MARKET_MASTERY';
  title: string;
  description?: string;
  icon?: string;
  tier?: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  points?: number;
  criteria?: {
    metric: string;
    threshold: number;
    achieved: boolean;
    achievedValue?: number;
  };
}

export class UpdateParticipantMetricsRequest {
  competitionParticipantId: string;
  currentCapital?: number;
  totalPnL?: number;
  pnlPercent?: number;
  riskScore?: number;
  consistency?: number;
  winRate?: number;
  totalTrades?: number;
  winningTrades?: number;
  losingTrades?: number;
  averageWin?: number;
  averageLoss?: number;
  profitFactor?: number;
  maxDrawdown?: number;
}

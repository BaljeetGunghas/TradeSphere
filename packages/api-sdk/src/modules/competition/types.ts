export type CompetitionStatus = 'DRAFT' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface Competition {
  id: string;
  name: string;
  description: string;
  status: CompetitionStatus;
  startDate: string;
  endDate: string;
  initialCapital: number;
  totalParticipants: number;
  prizePool: number;
  rules: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCompetitionRequest {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  prizePool: number;
  rules: string;
}

export interface UpdateCompetitionRequest {
  name?: string;
  description?: string;
  status?: CompetitionStatus;
  prizePool?: number;
  rules?: string;
}

export interface CompetitionEntry {
  id: string;
  competitionId: string;
  userId: string;
  portfolioId: string;
  rank: number;
  totalReturn: number;
  totalReturnPercent: number;
  finalCapital: number;
  status: 'ACTIVE' | 'DISQUALIFIED' | 'WITHDRAWN';
  joinedAt: string;
  updatedAt: string;
}

export interface JoinCompetitionRequest {
  competitionId: string;
  portfolioId: string;
}

export interface GetCompetitionsRequest {
  status?: CompetitionStatus;
  limit?: number;
  offset?: number;
}

export interface GetCompetitionsResponse {
  competitions: Competition[];
  total: number;
  limit: number;
  offset: number;
}

export interface CompetitionLeaderboard {
  rank: number;
  userId: string;
  userName: string;
  portfolioId: string;
  portfolioName: string;
  totalReturn: number;
  totalReturnPercent: number;
  finalCapital: number;
  wins: number;
  losses: number;
  status: string;
}

export interface GetCompetitionLeaderboardRequest {
  competitionId: string;
  limit?: number;
  offset?: number;
}

export interface GetCompetitionLeaderboardResponse {
  leaderboard: CompetitionLeaderboard[];
  total: number;
}

export interface Prize {
  rank: number;
  amount: number;
  percentage: number;
}

export interface CompetitionRules {
  tradingStrategy?: string;
  maxLeverageAllowed?: number;
  allowedAssets?: string[];
  blockedAssets?: string[];
  minimumHoldingPeriod?: number;
  maximumDrawdownLimit?: number;
}

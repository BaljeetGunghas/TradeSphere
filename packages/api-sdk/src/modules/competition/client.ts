import { TradeSphereClient } from '../../client';
import {
  Competition,
  CreateCompetitionRequest,
  UpdateCompetitionRequest,
  CompetitionEntry,
  JoinCompetitionRequest,
  GetCompetitionsRequest,
  GetCompetitionsResponse,
  CompetitionLeaderboard,
  GetCompetitionLeaderboardRequest,
  GetCompetitionLeaderboardResponse,
  Prize,
} from './types';

export class CompetitionModule {
  constructor(private client: TradeSphereClient) {}

  async createCompetition(request: CreateCompetitionRequest): Promise<Competition> {
    return this.client.post('/competitions', request);
  }

  async getCompetitions(request?: GetCompetitionsRequest): Promise<GetCompetitionsResponse> {
    const params = {
      ...(request?.status && { status: request.status }),
      ...(request?.limit && { limit: request.limit }),
      ...(request?.offset && { offset: request.offset }),
    };
    return this.client.get('/competitions', { params });
  }

  async getCompetition(competitionId: string): Promise<Competition> {
    return this.client.get(`/competitions/${competitionId}`);
  }

  async updateCompetition(competitionId: string, request: UpdateCompetitionRequest): Promise<Competition> {
    return this.client.patch(`/competitions/${competitionId}`, request);
  }

  async deleteCompetition(competitionId: string): Promise<{ message: string }> {
    return this.client.delete(`/competitions/${competitionId}`);
  }

  async joinCompetition(request: JoinCompetitionRequest): Promise<CompetitionEntry> {
    return this.client.post(`/competitions/${request.competitionId}/join`, {
      portfolioId: request.portfolioId,
    });
  }

  async withdrawFromCompetition(competitionId: string): Promise<{ message: string }> {
    return this.client.post(`/competitions/${competitionId}/withdraw`, {});
  }

  async getCompetitionLeaderboard(request: GetCompetitionLeaderboardRequest): Promise<GetCompetitionLeaderboardResponse> {
    const params = {
      ...(request.limit && { limit: request.limit }),
      ...(request.offset && { offset: request.offset }),
    };
    return this.client.get(`/competitions/${request.competitionId}/leaderboard`, { params });
  }

  async getUserCompetitionRank(competitionId: string): Promise<{
    rank: number;
    totalParticipants: number;
    percentile: number;
    return: number;
  }> {
    return this.client.get(`/competitions/${competitionId}/user-rank`);
  }

  async getCompetitionPrizes(competitionId: string): Promise<Prize[]> {
    const response = await this.client.get<{ prizes: Prize[] }>(`/competitions/${competitionId}/prizes`);
    return response.prizes;
  }

  async getMyCompetitions(): Promise<{
    active: CompetitionEntry[];
    completed: CompetitionEntry[];
  }> {
    return this.client.get('/competitions/my-competitions');
  }

  async getCompetitionStats(competitionId: string): Promise<{
    totalParticipants: number;
    activeParticipants: number;
    averageReturn: number;
    totalVolume: number;
    prizePoolAllocated: number;
    startDate: string;
    endDate: string;
    status: string;
  }> {
    return this.client.get(`/competitions/${competitionId}/stats`);
  }

  async getCompetitionRules(competitionId: string): Promise<{
    tradingStrategy?: string;
    maxLeverageAllowed?: number;
    allowedAssets?: string[];
    blockedAssets?: string[];
    minimumHoldingPeriod?: number;
    maximumDrawdownLimit?: number;
  }> {
    return this.client.get(`/competitions/${competitionId}/rules`);
  }
}

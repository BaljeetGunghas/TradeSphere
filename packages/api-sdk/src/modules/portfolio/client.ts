import { TradeSphereClient } from '../../client';
import {
  Portfolio,
  CreatePortfolioRequest,
  UpdatePortfolioRequest,
  PortfolioSummary,
  Holding,
  GetPortfoliosRequest,
  GetPortfoliosResponse,
  GetHoldingsRequest,
  GetHoldingsResponse,
  AddCashRequest,
  WithdrawCashRequest,
  CashTransaction,
  GetAllocationRequest,
  GetAllocationResponse,
} from './types';

export class PortfolioModule {
  constructor(private client: TradeSphereClient) {}

  async createPortfolio(request: CreatePortfolioRequest): Promise<Portfolio> {
    return this.client.post('/portfolios', request);
  }

  async getPortfolios(request?: GetPortfoliosRequest): Promise<GetPortfoliosResponse> {
    const params = {
      ...(request?.status && { status: request.status }),
      ...(request?.isPublic !== undefined && { isPublic: request.isPublic }),
      ...(request?.limit && { limit: request.limit }),
      ...(request?.offset && { offset: request.offset }),
    };
    return this.client.get('/portfolios', { params });
  }

  async getPortfolio(portfolioId: string): Promise<Portfolio> {
    return this.client.get(`/portfolios/${portfolioId}`);
  }

  async getPortfolioSummary(portfolioId: string): Promise<PortfolioSummary> {
    return this.client.get(`/portfolios/${portfolioId}/summary`);
  }

  async updatePortfolio(portfolioId: string, request: UpdatePortfolioRequest): Promise<Portfolio> {
    return this.client.patch(`/portfolios/${portfolioId}`, request);
  }

  async deletePortfolio(portfolioId: string): Promise<{ message: string }> {
    return this.client.delete(`/portfolios/${portfolioId}`);
  }

  async getHoldings(request: GetHoldingsRequest): Promise<GetHoldingsResponse> {
    const params = {
      ...(request.symbol && { symbol: request.symbol }),
      ...(request.limit && { limit: request.limit }),
      ...(request.offset && { offset: request.offset }),
    };
    return this.client.get(`/portfolios/${request.portfolioId}/holdings`, { params });
  }

  async getHolding(portfolioId: string, symbol: string): Promise<Holding> {
    return this.client.get(`/portfolios/${portfolioId}/holdings/${symbol}`);
  }

  async addCash(request: AddCashRequest): Promise<CashTransaction> {
    return this.client.post(`/portfolios/${request.portfolioId}/add-cash`, {
      amount: request.amount,
      description: request.description,
    });
  }

  async withdrawCash(request: WithdrawCashRequest): Promise<CashTransaction> {
    return this.client.post(`/portfolios/${request.portfolioId}/withdraw-cash`, {
      amount: request.amount,
      description: request.description,
    });
  }

  async getCashTransactions(portfolioId: string, limit = 50, offset = 0): Promise<{
    transactions: CashTransaction[];
    total: number;
  }> {
    return this.client.get(`/portfolios/${portfolioId}/cash-transactions`, {
      params: { limit, offset },
    });
  }

  async getAllocation(request: GetAllocationRequest): Promise<GetAllocationResponse> {
    return this.client.get(`/portfolios/${request.portfolioId}/allocation`);
  }

  async getPerformanceMetrics(portfolioId: string, period = '1M'): Promise<{
    totalReturn: number;
    totalReturnPercent: number;
    volatility: number;
    sharpeRatio: number;
    maxDrawdown: number;
    period: string;
  }> {
    return this.client.get(`/portfolios/${portfolioId}/performance`, {
      params: { period },
    });
  }

  async comparePortfolios(portfolioIds: string[]): Promise<{
    portfolios: Array<{
      id: string;
      name: string;
      performance: any;
    }>;
  }> {
    return this.client.post('/portfolios/compare', { portfolioIds });
  }
}

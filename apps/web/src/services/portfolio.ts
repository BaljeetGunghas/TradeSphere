import { BaseService } from './base';
import { Portfolio, Holding, PaginatedResponse } from '@/types/client';
import { API_ENDPOINTS } from '@/constants/api';

export interface PortfolioPerformance {
  xirr: number;
  cagr: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  volatility: number;
}

export class PortfolioService extends BaseService {
  async getPortfolios(): Promise<Portfolio[]> {
    return this.get<Portfolio[]>(API_ENDPOINTS.PORTFOLIO.LIST);
  }

  async getPortfolio(id: string): Promise<Portfolio> {
    return this.get<Portfolio>(API_ENDPOINTS.PORTFOLIO.DETAIL(id));
  }

  async getPortfolioHoldings(id: string): Promise<Holding[]> {
    return this.get<Holding[]>(API_ENDPOINTS.PORTFOLIO.HOLDINGS(id));
  }

  async getPortfolioPerformance(id: string): Promise<PortfolioPerformance> {
    return this.get<PortfolioPerformance>(API_ENDPOINTS.PORTFOLIO.PERFORMANCE(id));
  }
}

export const portfolioService = new PortfolioService();

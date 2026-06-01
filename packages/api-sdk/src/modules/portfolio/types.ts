export type PortfolioStatus = 'ACTIVE' | 'ARCHIVED' | 'DELETED' | 'SUSPENDED';

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  initialCapital: number;
  currentCapital: number;
  investedValue: number;
  cash: number;
  totalValue: number;
  gainLoss: number;
  gainLossPercent: number;
  status: PortfolioStatus;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePortfolioRequest {
  name: string;
  description?: string;
  initialCapital: number;
  isPublic?: boolean;
}

export interface UpdatePortfolioRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export interface PortfolioSummary {
  portfolio: Portfolio;
  holdings: number;
  cash: number;
  investedValue: number;
  totalValue: number;
  gainLoss: number;
  gainLossPercent: number;
  performance: PortfolioPerformance;
}

export interface PortfolioPerformance {
  totalReturn: number;
  totalReturnPercent: number;
  yearToDateReturn: number;
  monthlyReturn: number;
  weeklyReturn: number;
  bestDay: number;
  worstDay: number;
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
}

export interface Holding {
  id: string;
  portfolioId: string;
  symbol: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
  weightPercent: number;
  lastUpdated: string;
}

export interface GetPortfoliosRequest {
  status?: PortfolioStatus;
  isPublic?: boolean;
  limit?: number;
  offset?: number;
}

export interface GetPortfoliosResponse {
  portfolios: Portfolio[];
  total: number;
  limit: number;
  offset: number;
}

export interface GetHoldingsRequest {
  portfolioId: string;
  symbol?: string;
  limit?: number;
  offset?: number;
}

export interface GetHoldingsResponse {
  holdings: Holding[];
  total: number;
  limit: number;
  offset: number;
}

export interface AddCashRequest {
  portfolioId: string;
  amount: number;
  description?: string;
}

export interface WithdrawCashRequest {
  portfolioId: string;
  amount: number;
  description?: string;
}

export interface CashTransaction {
  id: string;
  portfolioId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL';
  amount: number;
  description?: string;
  transactedAt: string;
}

export interface PortfolioAllocation {
  symbol: string;
  value: number;
  percent: number;
}

export interface GetAllocationRequest {
  portfolioId: string;
}

export interface GetAllocationResponse {
  allocation: PortfolioAllocation[];
  cash: number;
  cashPercent: number;
}

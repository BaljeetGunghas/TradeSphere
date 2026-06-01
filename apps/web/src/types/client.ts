export type OrderType = 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
export type OrderSide = 'BUY' | 'SELL';
export type OrderStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXECUTED' | 'PARTIALLY_FILLED' | 'CANCELLED' | 'EXPIRED';
export type PositionType = 'INTRADAY' | 'DELIVERY';
export type RiskProfile = 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';
export type InvestmentExperience = 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT';
export type PortfolioStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface ClientUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  riskProfile: RiskProfile;
  investmentExperience: InvestmentExperience;
  accountStatus: string;
  kycStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESUBMIT';
  createdAt: string;
}

export interface Portfolio {
  id: string;
  name: string;
  totalCapital: number;
  currentCapital: number;
  availableCapital: number;
  usedCapital: number;
  investedCapital: number;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
  xirr: number;
  cagr: number;
  sharpeRatio: number;
  sortinoRatio: number;
  beta: number;
  alpha: number;
  maxDrawdown: number;
  volatility: number;
  status: PortfolioStatus;
  createdAt: string;
}

export interface Order {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
  stopPrice?: number;
  status: OrderStatus;
  filledQuantity: number;
  averageExecutionPrice?: number;
  commission: number;
  createdAt: string;
  updatedAt: string;
}

export interface Trade {
  id: string;
  orderId: string;
  symbol: string;
  quantity: number;
  price: number;
  commission: number;
  executedAt: string;
}

export interface Position {
  id: string;
  symbol: string;
  type: PositionType;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
  sector?: string;
}

export interface Holding {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  marketValue: number;
  investedValue: number;
  unrealizedPnL: number;
  realizedPnL: number;
  dayPnL: number;
  weightPercent: number;
  sector?: string;
}

export interface Watchlist {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  items: WatchlistItem[];
  createdAt: string;
}

export interface WatchlistItem {
  symbol: string;
  exchange: string;
  addedAt: string;
}

export interface MarketQuote {
  symbol: string;
  lastPrice: number;
  bid: number;
  ask: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  dayChange: number;
  dayChangePercent: number;
  timestamp: string;
}

export interface Instrument {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
  sector?: string;
  industry?: string;
}

export interface OrderCreationRequest {
  symbol: string;
  exchange: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
  stopPrice?: number;
  expiry?: string;
}

export type UserRole = 'CLIENT' | 'PROVIDER' | 'ADMIN';

export interface ClientAuthResponse {
  accessToken: string;
  user: ClientUser;
}

export interface ApiErrorResponse {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

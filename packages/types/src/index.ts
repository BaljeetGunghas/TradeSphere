/**
 * TradeSphere Shared Types
 * Central repository for all application types
 */

// ============================================================================
// ENUMS
// ============================================================================

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  SERVICE_PROVIDER = 'SERVICE_PROVIDER',
  CLIENT = 'CLIENT',
  SUPPORT = 'SUPPORT',
  SUB_ADMIN = 'SUB_ADMIN',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  DELETED = 'DELETED',
}

export enum OrderSide {
  BUY = 'BUY',
  SELL = 'SELL',
}

export enum OrderType {
  MARKET = 'MARKET',
  LIMIT = 'LIMIT',
  STOP_LOSS = 'STOP_LOSS',
  STOP_LOSS_MARKET = 'STOP_LOSS_MARKET',
  GTT = 'GTT',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  EXECUTED = 'EXECUTED',
  PARTIALLY_FILLED = 'PARTIALLY_FILLED',
  EXPIRED = 'EXPIRED',
}

export enum OrderValidity {
  DAY = 'DAY',
  IOC = 'IOC',
  GTC = 'GTC',
}

export enum InstrumentType {
  EQUITY = 'EQUITY',
  FUTURE = 'FUTURE',
  OPTION = 'OPTION',
  INDEX = 'INDEX',
  CURRENCY = 'CURRENCY',
}

export enum ExchangeCode {
  NSE = 'NSE',
  BSE = 'BSE',
  NCDEX = 'NCDEX',
  MCX = 'MCX',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
}

export enum PaymentStatus {
  INITIATED = 'INITIATED',
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum ProviderStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
}

// ============================================================================
// AUTH TYPES
// ============================================================================

export interface User {
  id: string;
  uuid: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  twoFactorEnabled: boolean;
  profilePicture?: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  tenantId: string;
  iat: number;
  exp: number;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Session {
  id: string;
  uuid: string;
  userId: string;
  deviceId: string;
  accessToken: string;
  refreshToken: string;
  isActive: boolean;
  lastActivityAt: Date;
}

// ============================================================================
// TRADING TYPES
// ============================================================================

export interface Instrument {
  id: string;
  uuid: string;
  symbol: string;
  name: string;
  isin: string;
  type: InstrumentType;
  exchangeCode: ExchangeCode;
  sector?: string;
  lotSize: number;
  tickSize: number;
  isActive: boolean;
}

export interface Order {
  id: string;
  uuid: string;
  userId: string;
  instrumentId: string;
  symbol: string;
  side: OrderSide;
  orderType: OrderType;
  quantity: number;
  price: number;
  status: OrderStatus;
  executedQuantity: number;
  pendingQuantity: number;
  validity: OrderValidity;
  validityDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Position {
  id: string;
  uuid: string;
  userId: string;
  instrumentId: string;
  symbol: string;
  quantity: number;
  averageBuyPrice: number;
  lastPrice: number;
  currentValue: number;
  unrealizedPnL: number;
  unrealizedPnLPercentage: number;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Portfolio {
  id: string;
  uuid: string;
  userId: string;
  totalInvested: number;
  currentValue: number;
  totalPnL: number;
  totalPnLPercentage: number;
  holdings: Position[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Trade {
  id: string;
  uuid: string;
  userId: string;
  instrumentId: string;
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  pnl?: number;
  pnlPercentage?: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// PROVIDER TYPES
// ============================================================================

export interface Provider {
  id: string;
  uuid: string;
  userId: string;
  providerName: string;
  description?: string;
  rating: number;
  followers: number;
  subscriptionFee: number;
  status: ProviderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProviderStrategy {
  id: string;
  uuid: string;
  providerId: string;
  strategyName: string;
  category: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// SUBSCRIPTION TYPES
// ============================================================================

export interface SubscriptionPlan {
  id: string;
  uuid: string;
  name: string;
  price: number;
  billingCycle: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  features: string[];
  limits: Record<string, number>;
  createdAt: Date;
}

export interface Subscription {
  id: string;
  uuid: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  startDate: Date;
  endDate: Date;
  nextBillingDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  uuid: string;
  userId: string;
  amount: number;
  status: PaymentStatus;
  gateway: 'STRIPE' | 'RAZORPAY';
  transactionId: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  meta?: Record<string, any>;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface AuthenticatedRequest {
  user: User;
  session: Session;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc' | 1 | -1;
}

export interface FilterQuery {
  [key: string]: any;
}

// ============================================================================
// ERROR TYPES
// ============================================================================

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 500,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// ============================================================================
// WEBSOCKET TYPES
// ============================================================================

export interface WebSocketMessage<T = any> {
  type: string;
  payload: T;
  timestamp: number;
}

export interface WebSocketEvent {
  event: string;
  data: any;
}

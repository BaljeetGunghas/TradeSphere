/**
 * ENUM TYPES
 * Central repository for all enum definitions
 * Used across application for type-safe constants
 */

// ============================================================================
// USER & AUTH ENUMS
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

export enum DeviceType {
  WEB = 'WEB',
  MOBILE = 'MOBILE',
  TABLET = 'TABLET',
  DESKTOP = 'DESKTOP',
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

// ============================================================================
// TRADING ENUMS
// ============================================================================

export enum OrderSide {
  BUY = 'BUY',
  SELL = 'SELL',
}

export enum OrderType {
  MARKET = 'MARKET',
  LIMIT = 'LIMIT',
  STOP_LOSS = 'STOP_LOSS',
  STOP_LOSS_MARKET = 'STOP_LOSS_MARKET',
  GTT = 'GTT', // Good Till Triggered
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
  IOC = 'IOC', // Immediate or Cancel
  GTC = 'GTC', // Good Till Cancel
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

export enum PositionStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  PARTIALLY_CLOSED = 'PARTIALLY_CLOSED',
}

export enum TradeStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum TradeSide {
  LONG = 'LONG',
  SHORT = 'SHORT',
}

// ============================================================================
// MARKET ENUMS
// ============================================================================

export enum MarketStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  HOLIDAY = 'HOLIDAY',
  EXTENDED = 'EXTENDED', // Extended trading hours
}

export enum QuoteStatus {
  ACTIVE = 'ACTIVE',
  HALTED = 'HALTED',
  SUSPENDED = 'SUSPENDED',
  DELISTED = 'DELISTED',
}

// ============================================================================
// PROVIDER & COPY TRADING ENUMS
// ============================================================================

export enum ProviderStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
}

export enum CopyTradingStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  STOPPED = 'STOPPED',
}

export enum StrategyCategory {
  INTRADAY = 'INTRADAY',
  SWING = 'SWING',
  POSITIONAL = 'POSITIONAL',
  LONG_TERM = 'LONG_TERM',
  OPTIONS = 'OPTIONS',
  HYBRID = 'HYBRID',
}

// ============================================================================
// SUBSCRIPTION & PAYMENT ENUMS
// ============================================================================

export enum SubscriptionPlanTier {
  FREE = 'FREE',
  BASIC = 'BASIC',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE',
}

export enum BillingCycle {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  ANNUAL = 'ANNUAL',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
}

export enum PaymentMethod {
  CARD = 'CARD',
  UPI = 'UPI',
  NETBANKING = 'NETBANKING',
  WALLET = 'WALLET',
}

export enum PaymentStatus {
  INITIATED = 'INITIATED',
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentGateway {
  STRIPE = 'STRIPE',
  RAZORPAY = 'RAZORPAY',
}

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  ISSUED = 'ISSUED',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

// ============================================================================
// LEARNING & COMPETITION ENUMS
// ============================================================================

export enum CourseLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
}

export enum AssessmentStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  PASSED = 'PASSED',
  FAILED = 'FAILED',
}

export enum CompetitionStatus {
  DRAFT = 'DRAFT',
  REGISTRATION_OPEN = 'REGISTRATION_OPEN',
  LIVE = 'LIVE',
  CLOSED = 'CLOSED',
  COMPLETED = 'COMPLETED',
}

export enum CompetitionType {
  PAPER_TRADING = 'PAPER_TRADING',
  COPY_TRADING = 'COPY_TRADING',
  STRATEGY = 'STRATEGY',
}

// ============================================================================
// NOTIFICATION ENUMS
// ============================================================================

export enum NotificationType {
  ORDER = 'ORDER',
  EXECUTION = 'EXECUTION',
  POSITION = 'POSITION',
  RISK_ALERT = 'RISK_ALERT',
  NEWS = 'NEWS',
  PROMOTION = 'PROMOTION',
  SYSTEM = 'SYSTEM',
}

export enum NotificationChannel {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
}

export enum AlertType {
  PRICE = 'PRICE',
  PORTFOLIO = 'PORTFOLIO',
  RISK = 'RISK',
  PERFORMANCE = 'PERFORMANCE',
  MARKET = 'MARKET',
  CUSTOM = 'CUSTOM',
}

export enum AlertFrequency {
  ONCE = 'ONCE',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
}

// ============================================================================
// SUPPORT ENUMS
// ============================================================================

export enum SupportCategory {
  BUG = 'BUG',
  FEATURE_REQUEST = 'FEATURE_REQUEST',
  GENERAL_INQUIRY = 'GENERAL_INQUIRY',
  PAYMENT_ISSUE = 'PAYMENT_ISSUE',
  TECHNICAL_SUPPORT = 'TECHNICAL_SUPPORT',
}

export enum SupportPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum SupportTicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  WAITING_USER = 'WAITING_USER',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

// ============================================================================
// AUDIT & LOGGING ENUMS
// ============================================================================

export enum AuditAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  EXECUTE = 'EXECUTE',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
}

export enum AuditResourceType {
  USER = 'USER',
  ORDER = 'ORDER',
  POSITION = 'POSITION',
  PORTFOLIO = 'PORTFOLIO',
  PROVIDER = 'PROVIDER',
  SUBSCRIPTION = 'SUBSCRIPTION',
  PAYMENT = 'PAYMENT',
  SYSTEM = 'SYSTEM',
}

// ============================================================================
// SYSTEM ENUMS
// ============================================================================

export enum FeatureFlagCategory {
  FEATURE = 'FEATURE',
  EXPERIMENT = 'EXPERIMENT',
  MAINTENANCE = 'MAINTENANCE',
  SECURITY = 'SECURITY',
}

export enum PermissionScope {
  SELF = 'SELF',
  TEAM = 'TEAM',
  ORGANIZATION = 'ORGANIZATION',
  GLOBAL = 'GLOBAL',
}

export enum JobPriority {
  CRITICAL = 100,
  HIGH = 50,
  NORMAL = 10,
  LOW = 1,
}

// ============================================================================
// UTILITY ENUMS
// ============================================================================

export enum SortOrder {
  ASC = 1,
  DESC = -1,
}

export enum TimePeriod {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
  YTD = 'YTD', // Year to Date
  ALL = 'ALL',
}

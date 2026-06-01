/**
 * APPLICATION CONSTANTS
 * Centralized configuration values used throughout the application
 */

import { UserRole, SubscriptionPlanTier, JobPriority } from '../common/types/enum.types';

// ============================================================================
// APPLICATION METADATA
// ============================================================================

export const APP_CONFIG = {
  NAME: 'TradeSphere',
  VERSION: '1.0.0',
  DESCRIPTION: 'Indian Stock Market Paper Trading Ecosystem',
  ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 3000,
  API_VERSION: 'v1',
  API_PREFIX: '/api/v1',
};

// ============================================================================
// JWT & AUTHENTICATION CONSTANTS
// ============================================================================

export const JWT_CONFIG = {
  ACCESS_TOKEN_EXPIRY: '15m', // 15 minutes
  REFRESH_TOKEN_EXPIRY: '7d', // 7 days
  ACCESS_TOKEN_EXPIRY_SECONDS: 15 * 60,
  REFRESH_TOKEN_EXPIRY_SECONDS: 7 * 24 * 60 * 60,
  TOKEN_ROTATION_ENABLED: true,
  REFRESH_TOKEN_SLIDING_WINDOW: 30 * 24 * 60 * 60, // 30 days max lifetime
};

export const AUTH_CONFIG = {
  MAX_LOGIN_ATTEMPTS: 5,
  LOGIN_ATTEMPT_WINDOW_MINUTES: 15,
  LOCKOUT_DURATION_MINUTES: 15,
  SESSION_TIMEOUT_MINUTES: 30,
  CONCURRENT_SESSIONS_MAX: 5,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REQUIRE_UPPERCASE: true,
  PASSWORD_REQUIRE_LOWERCASE: true,
  PASSWORD_REQUIRE_NUMBERS: true,
  PASSWORD_REQUIRE_SPECIAL: true,
  OTP_EXPIRY_MINUTES: 10,
  OTP_LENGTH: 6,
  TWO_FA_BACKUP_CODES: 10,
};

// ============================================================================
// PAGINATION & QUERY CONSTANTS
// ============================================================================

export const PAGINATION_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
};

export const QUERY_LIMITS = {
  ORDERS_PER_PAGE: 50,
  TRADES_PER_PAGE: 50,
  POSITIONS_PER_PAGE: 100,
  PROVIDERS_PER_PAGE: 20,
  NOTIFICATIONS_PER_PAGE: 30,
  AUDIT_LOGS_PER_PAGE: 100,
  COMPETITION_LEADERBOARD_PER_PAGE: 100,
};

// ============================================================================
// RATE LIMITING CONSTANTS
// ============================================================================

export const RATE_LIMITS = {
  // Per IP address
  GLOBAL_WINDOW_MINUTES: 60,
  GLOBAL_MAX_REQUESTS: 1000,

  // Per authenticated user
  USER_WINDOW_MINUTES: 60,
  USER_MAX_REQUESTS: 10000,

  // Per endpoint (specific limits)
  AUTH_LOGIN_WINDOW_MINUTES: 15,
  AUTH_LOGIN_MAX_ATTEMPTS: 5,

  ORDER_PLACEMENT_WINDOW_MINUTES: 1,
  ORDER_PLACEMENT_MAX_PER_MINUTE: 100,

  API_EXPORT_WINDOW_MINUTES: 60,
  API_EXPORT_MAX_PER_HOUR: 10,

  REPORT_GENERATION_WINDOW_HOURS: 1,
  REPORT_GENERATION_MAX_PER_HOUR: 5,
};

// ============================================================================
// TRADING CONSTANTS
// ============================================================================

export const TRADING_CONFIG = {
  // Order limits per day
  MAX_ORDERS_PER_DAY: 10000,
  MAX_ORDERS_PER_MINUTE: 100,

  // Position limits
  MAX_POSITIONS_PER_USER: 1000,
  MAX_QUANTITY_PER_ORDER: 100000,
  MIN_QUANTITY_PER_ORDER: 1,

  // Price limits
  MIN_PRICE: 0.01,
  MAX_PRICE: 999999.99,

  // Order validity
  DEFAULT_ORDER_VALIDITY: 'DAY',
  MAX_GTT_VALIDITY_DAYS: 365,

  // Execution
  ORDER_EXECUTION_TIMEOUT_SECONDS: 30,
  MAX_EXECUTION_RETRIES: 3,

  // Market hours (IST)
  MARKET_OPEN_TIME: '09:15', // 9:15 AM
  MARKET_CLOSE_TIME: '15:30', // 3:30 PM
  PRE_MARKET_OPEN_TIME: '09:00', // 9:00 AM
  EXTENDED_HOURS_CLOSE_TIME: '16:00', // 4:00 PM

  // Circuit breaker
  CIRCUIT_BREAKER_THRESHOLD: 10, // %
  CIRCUIT_BREAKER_HALT_MINUTES: 15,
};

// ============================================================================
// PORTFOLIO & ANALYTICS CONSTANTS
// ============================================================================

export const PORTFOLIO_CONFIG = {
  // Rebalancing
  REBALANCE_CHECK_INTERVAL_HOURS: 24,
  REBALANCE_THRESHOLD_PERCENTAGE: 5,

  // PnL calculation
  PNL_UPDATE_INTERVAL_SECONDS: 60,
  DAILY_PNL_SETTLEMENT_TIME: '23:59:59', // End of day

  // Risk analysis
  RISK_CHECK_INTERVAL_MINUTES: 1,
  MAX_PORTFOLIO_DRAWDOWN_PERCENTAGE: 50,
  VAR_CONFIDENCE_LEVEL: 0.95, // 95% confidence
  VAR_TIME_HORIZON_DAYS: 1,
};

export const ANALYTICS_CONFIG = {
  // Metric calculations
  METRICS_CACHE_TTL_MINUTES: 5,
  METRICS_UPDATE_INTERVAL_MINUTES: 1,

  // Performance calculations
  SHARPE_RATIO_RISK_FREE_RATE: 0.04, // 4% annual
  RETURNS_CALCULATION_LOOKBACK_DAYS: 365,

  // Leaderboard
  LEADERBOARD_UPDATE_INTERVAL_SECONDS: 30,
  LEADERBOARD_TOP_N: 100,
};

// ============================================================================
// MARKET DATA CONSTANTS
// ============================================================================

export const MARKET_DATA_CONFIG = {
  // Quote updates
  QUOTE_UPDATE_INTERVAL_MILLISECONDS: 500,
  QUOTE_CACHE_TTL_SECONDS: 5,

  // Historical data
  HISTORICAL_DATA_RETENTION_DAYS: 365 * 5, // 5 years

  // Market depth
  MARKET_DEPTH_LEVELS: 10,
  MARKET_DEPTH_UPDATE_INTERVAL_MILLISECONDS: 1000,

  // Option chain
  OPTION_CHAIN_CACHE_TTL_MINUTES: 1,
  OPTION_CHAIN_UPDATE_INTERVAL_SECONDS: 30,
};

// ============================================================================
// PROVIDER & COPY TRADING CONSTANTS
// ============================================================================

export const PROVIDER_CONFIG = {
  // Verification
  VERIFICATION_REQUIRED: true,
  VERIFICATION_TIMEOUT_DAYS: 30,

  // Performance calculation
  MIN_TRADES_FOR_RATING: 10,
  MIN_TRADING_DAYS: 30,

  // Risk controls
  MAX_ALLOCATION_PERCENTAGE: 100,
  MIN_ALLOCATION_PERCENTAGE: 1,
  MAX_CLIENT_ALLOCATION: 0.1, // 10% of provider's capital

  // Suspension
  MAX_CONSECUTIVE_LOSSES: 5,
  MAX_DRAWDOWN_FOR_SUSPENSION: 0.5, // 50%
};

export const COPY_TRADING_CONFIG = {
  // Synchronization
  SYNC_INTERVAL_SECONDS: 5,
  MAX_REPLICATION_DELAY_SECONDS: 30,

  // Limit checks
  MIN_ALLOCATION_PERCENTAGE: 1,
  MAX_ALLOCATION_PERCENTAGE: 100,

  // Error handling
  MAX_REPLICATION_RETRIES: 3,
  REPLICATION_FAILURE_ALERT_THRESHOLD: 5, // consecutive failures

  // Statistics
  STATS_UPDATE_INTERVAL_HOURS: 1,
};

// ============================================================================
// SUBSCRIPTION & PAYMENT CONSTANTS
// ============================================================================

export const SUBSCRIPTION_CONFIG = {
  // Plan limits
  PLAN_LIMITS: {
    [SubscriptionPlanTier.FREE]: {
      MAX_WATCHLISTS: 3,
      MAX_ORDERS_PER_DAY: 100,
      MAX_PROVIDERS: 1,
      API_CALLS_PER_MONTH: 10000,
      DATA_RETENTION_DAYS: 30,
    },
    [SubscriptionPlanTier.BASIC]: {
      MAX_WATCHLISTS: 10,
      MAX_ORDERS_PER_DAY: 1000,
      MAX_PROVIDERS: 5,
      API_CALLS_PER_MONTH: 100000,
      DATA_RETENTION_DAYS: 90,
    },
    [SubscriptionPlanTier.PRO]: {
      MAX_WATCHLISTS: 50,
      MAX_ORDERS_PER_DAY: 10000,
      MAX_PROVIDERS: 20,
      API_CALLS_PER_MONTH: 1000000,
      DATA_RETENTION_DAYS: 365,
    },
    [SubscriptionPlanTier.ENTERPRISE]: {
      MAX_WATCHLISTS: 999,
      MAX_ORDERS_PER_DAY: 999999,
      MAX_PROVIDERS: 999,
      API_CALLS_PER_MONTH: 9999999,
      DATA_RETENTION_DAYS: 2555, // 7 years
    },
  },

  // Renewal
  RENEWAL_CHECK_INTERVAL_HOURS: 1,
  RENEWAL_GRACE_PERIOD_DAYS: 3,
  RENEWAL_RETRY_INTERVAL_HOURS: 24,
  MAX_RENEWAL_RETRIES: 3,

  // Downgrade
  IMMEDIATE_DOWNGRADE_ALLOWED: true,
  DOWNGRADE_EFFECTIVE_DATE: 'NEXT_BILLING_CYCLE', // or 'IMMEDIATE'
};

export const PAYMENT_CONFIG = {
  // Processing
  PAYMENT_TIMEOUT_SECONDS: 60,
  MAX_PAYMENT_RETRIES: 3,
  PAYMENT_RETRY_BACKOFF_SECONDS: 60,

  // Refunds
  REFUND_WINDOW_DAYS: 30,
  AUTO_REFUND_FAILED_PAYMENTS: true,

  // Webhooks
  WEBHOOK_TIMEOUT_SECONDS: 30,
  WEBHOOK_MAX_RETRIES: 5,
  WEBHOOK_RETRY_BACKOFF_SECONDS: 60,

  // Reconciliation
  RECONCILIATION_INTERVAL_HOURS: 1,
};

// ============================================================================
// NOTIFICATION CONSTANTS
// ============================================================================

export const NOTIFICATION_CONFIG = {
  // Retention
  NOTIFICATION_RETENTION_DAYS: 30,
  MARKED_DELETED_RETENTION_DAYS: 90,

  // Batching
  EMAIL_BATCH_SIZE: 100,
  SMS_BATCH_SIZE: 100,
  PUSH_BATCH_SIZE: 500,

  // Rate limiting per user
  MAX_DAILY_EMAILS: 50,
  MAX_DAILY_SMS: 20,
  MAX_DAILY_PUSH: 100,

  // Queue
  NOTIFICATION_QUEUE_TTL_HOURS: 24,
  NOTIFICATION_DELIVERY_TIMEOUT_MINUTES: 5,
};

// ============================================================================
// LEARNING & COMPETITION CONSTANTS
// ============================================================================

export const LEARNING_CONFIG = {
  // Progress tracking
  MIN_COMPLETION_PERCENTAGE: 80, // for certificate
  CERTIFICATE_VALIDITY_DAYS: 365 * 2, // 2 years

  // Assessment
  MAX_ASSESSMENT_ATTEMPTS: 3,
  PASSING_SCORE: 70, // 70%
};

export const COMPETITION_CONFIG = {
  // Limits
  MIN_PARTICIPANTS: 2,
  MAX_PARTICIPANTS: 10000,

  // Leaderboard
  LEADERBOARD_UPDATE_INTERVAL_SECONDS: 30,
  LEADERBOARD_SNAPSHOT_INTERVAL_HOURS: 1,

  // Results
  RESULTS_FINALIZE_AFTER_MINUTES: 30, // after close
  PRIZE_DISTRIBUTION_DAYS: 7,
};

// ============================================================================
// AUDIT & LOGGING CONSTANTS
// ============================================================================

export const AUDIT_CONFIG = {
  // Retention
  AUDIT_LOG_RETENTION_DAYS: 365 * 7, // 7 years (compliance)
  ACTIVITY_LOG_RETENTION_DAYS: 180,
  ERROR_LOG_RETENTION_DAYS: 90,
  ACCESS_LOG_RETENTION_DAYS: 30,

  // Sensitive actions to log
  SENSITIVE_ACTIONS: [
    'user.deactivated',
    'user.suspended',
    'subscription.cancelled',
    'payment.refunded',
    'provider.suspended',
    'system.config_changed',
    'system.feature_flag_toggled',
  ],
};

// ============================================================================
// CACHE CONSTANTS
// ============================================================================

export const CACHE_TTL = {
  // User data
  USER_PROFILE: 300, // 5 minutes
  USER_PERMISSIONS: 600, // 10 minutes
  USER_PREFERENCES: 300, // 5 minutes

  // Trading data
  INSTRUMENT_DATA: 3600, // 1 hour
  MARKET_QUOTE: 5, // 5 seconds
  MARKET_DEPTH: 10, // 10 seconds
  OPTION_CHAIN: 60, // 1 minute

  // Provider data
  PROVIDER_PERFORMANCE: 3600, // 1 hour
  PROVIDER_STRATEGIES: 3600, // 1 hour

  // Analytics
  PORTFOLIO_METRICS: 300, // 5 minutes
  PERFORMANCE_METRICS: 600, // 10 minutes

  // System
  FEATURE_FLAGS: 600, // 10 minutes
  SYSTEM_CONFIG: 3600, // 1 hour
  RATE_LIMIT_COUNTERS: 60, // 1 minute
};

// ============================================================================
// BACKGROUND JOB CONSTANTS
// ============================================================================

export const JOB_CONFIG = {
  // Job queues with priority
  QUEUES: {
    PAYMENTS: { priority: JobPriority.CRITICAL, concurrency: 5 },
    EMAILS: { priority: JobPriority.HIGH, concurrency: 10 },
    SMS: { priority: JobPriority.HIGH, concurrency: 10 },
    PUSH_NOTIFICATIONS: { priority: JobPriority.HIGH, concurrency: 20 },
    AUDIT_LOGS: { priority: JobPriority.HIGH, concurrency: 5 },
    REPORT_GENERATION: { priority: JobPriority.NORMAL, concurrency: 2 },
    PORTFOLIO_CALCULATION: { priority: JobPriority.NORMAL, concurrency: 3 },
    RISK_ANALYSIS: { priority: JobPriority.NORMAL, concurrency: 3 },
    ANALYTICS_UPDATE: { priority: JobPriority.NORMAL, concurrency: 2 },
    LEADERBOARD_UPDATE: { priority: JobPriority.NORMAL, concurrency: 1 },
    COPY_TRADING_SYNC: { priority: JobPriority.NORMAL, concurrency: 5 },
    DATA_CLEANUP: { priority: JobPriority.LOW, concurrency: 1 },
    BACKUP: { priority: JobPriority.LOW, concurrency: 1 },
  },

  // Retry configuration
  MAX_ATTEMPTS: 3,
  BACKOFF_MULTIPLIER: 2,
  BACKOFF_MIN_MS: 1000,
  BACKOFF_MAX_MS: 60000,

  // Dead Letter Queue
  DLQ_TTL_DAYS: 30,
};

// ============================================================================
// SECURITY CONSTANTS
// ============================================================================

export const SECURITY_CONFIG = {
  // Encryption
  ENCRYPTION_ALGORITHM: 'aes-256-gcm',
  ENCRYPTION_KEY_ENCODING: 'hex',

  // Bcrypt
  BCRYPT_ROUNDS: 12,

  // CORS
  CORS_ALLOWED_ORIGINS: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  CORS_ALLOWED_METHODS: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  CORS_ALLOWED_HEADERS: ['Content-Type', 'Authorization'],
  CORS_CREDENTIALS: true,

  // CSRF
  CSRF_ENABLED: true,
  CSRF_HEADER: 'X-CSRF-Token',

  // Headers
  HELMET_ENABLED: true,
  HSTS_MAX_AGE_SECONDS: 31536000, // 1 year

  // IP Whitelist (optional)
  IP_WHITELIST_ENABLED: false,
  IP_WHITELIST: [],

  // Session
  SESSION_SECURE: process.env.NODE_ENV === 'production',
  SESSION_SAME_SITE: 'strict',
  SESSION_HTTP_ONLY: true,
};

// ============================================================================
// EMAIL & SMS CONSTANTS
// ============================================================================

export const EMAIL_CONFIG = {
  FROM_EMAIL: process.env.EMAIL_FROM || 'noreply@tradesphere.com',
  FROM_NAME: 'TradeSphere',

  // Templates
  TEMPLATES: {
    SIGNUP_VERIFICATION: 'signup-verification',
    LOGIN_OTP: 'login-otp',
    PASSWORD_RESET: 'password-reset',
    ORDER_EXECUTED: 'order-executed',
    ALERT_TRIGGERED: 'alert-triggered',
    SUBSCRIPTION_RENEWED: 'subscription-renewed',
    PAYMENT_FAILED: 'payment-failed',
    REPORT_READY: 'report-ready',
  },
};

export const SMS_CONFIG = {
  SENDER_ID: 'TRADESPH',
  MAX_LENGTH: 160, // SMS character limit
};

// ============================================================================
// STORAGE CONSTANTS
// ============================================================================

export const STORAGE_CONFIG = {
  // S3
  BUCKET_NAME: process.env.S3_BUCKET || 'tradesphere-prod',
  REGION: process.env.AWS_REGION || 'ap-south-1',
  ACL: 'private',
  VERSIONING_ENABLED: true,

  // File limits
  MAX_FILE_SIZE_MB: 50,
  ALLOWED_FILE_TYPES: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
  ],

  // Paths
  DOCUMENTS_PATH: 'documents',
  REPORTS_PATH: 'reports',
  UPLOADS_PATH: 'uploads',
  BACKUPS_PATH: 'backups',
};

// ============================================================================
// DATABASE CONSTANTS
// ============================================================================

export const DB_CONFIG = {
  // Connection
  POOL_SIZE: 50,
  POOL_TIMEOUT_SECONDS: 30,
  SOCKET_TIMEOUT_SECONDS: 30,

  // Indexes
  AUTO_INDEX_CREATION: true,

  // Transactions
  TRANSACTION_TIMEOUT_SECONDS: 30,

  // Data retention
  DATA_RETENTION_POLICIES: {
    MARKET_DATA_DAYS: 365 * 5, // 5 years
    AUDIT_LOGS_DAYS: 365 * 7, // 7 years
    ACTIVITY_LOGS_DAYS: 180,
    ERROR_LOGS_DAYS: 90,
    SESSIONS_DAYS: 30,
  },
};

// ============================================================================
// MONITORING & OBSERVABILITY
// ============================================================================

export const MONITORING_CONFIG = {
  // Sentry
  SENTRY_ENABLED: process.env.NODE_ENV === 'production',
  SENTRY_SAMPLE_RATE: 0.1, // 10%
  SENTRY_TRACE_SAMPLE_RATE: 0.05, // 5%

  // Metrics
  METRICS_ENABLED: true,
  METRICS_INTERVAL_SECONDS: 60,

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  LOG_FORMAT: 'json',
};

// ============================================================================
// FEATURE FLAGS
// ============================================================================

export const FEATURE_FLAGS = {
  PAPER_TRADING_ENABLED: true,
  COPY_TRADING_ENABLED: true,
  OPTIONS_TRADING_ENABLED: true,
  AI_ASSISTANT_ENABLED: true,
  LEARNING_MODULE_ENABLED: true,
  COMPETITIONS_ENABLED: true,
  ADVANCED_ANALYTICS_ENABLED: true,
};

// ============================================================================
// DEFAULT VALUES
// ============================================================================

export const DEFAULTS = {
  // User
  DEFAULT_TIMEZONE: 'Asia/Kolkata',
  DEFAULT_LANGUAGE: 'en',
  DEFAULT_CURRENCY: 'INR',

  // Trading
  DEFAULT_ORDER_TYPE: 'MARKET',
  DEFAULT_ORDER_VALIDITY: 'DAY',

  // Pagination
  DEFAULT_PAGE_SIZE: 20,

  // Time intervals (in minutes)
  DEFAULT_CACHE_TTL: 300, // 5 minutes
  DEFAULT_SESSION_TIMEOUT: 30, // 30 minutes
};

/**
 * VALIDATION SCHEMAS
 * Comprehensive Zod schemas for all DTOs
 */

import { z } from 'zod';

// ============================================================================
// COMMON SCHEMAS
// ============================================================================

/**
 * UUID v4 validation
 */
export const UUIDSchema = z.string().uuid();

/**
 * MongoDB ObjectId validation
 */
export const MongoIdSchema = z.string().regex(/^[0-9a-f]{24}$/i, 'Invalid MongoDB ObjectId');

/**
 * Email validation
 */
export const EmailSchema = z.string().email().toLowerCase();

/**
 * Phone validation (10 digit Indian number)
 */
export const PhoneSchema = z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits');

/**
 * Currency validation
 */
export const CurrencySchema = z.number().positive('Currency must be positive').finite();

/**
 * Percentage validation (0-100)
 */
export const PercentageSchema = z.number().min(0).max(100);

/**
 * Date string validation
 */
export const DateStringSchema = z.string().datetime();

/**
 * Pagination query
 */
export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['1', '-1', 'asc', 'desc']).optional(),
});

/**
 * Search & filter
 */
export const SearchFilterSchema = z.object({
  search: z.string().optional(),
  filters: z.record(z.string(), z.any()).optional(),
});

// ============================================================================
// USER VALIDATION SCHEMAS
// ============================================================================

/**
 * Password validation rules
 */
export const PasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be less than 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character');

/**
 * Strong password confirmation
 */
export const PasswordConfirmSchema = z.object({
  password: PasswordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

/**
 * User profile update
 */
export const UserProfileUpdateSchema = z.object({
  firstName: z.string().min(2).max(50).optional(),
  lastName: z.string().min(2).max(50).optional(),
  phone: PhoneSchema.optional(),
  profilePicture: z.string().url().optional(),
  dateOfBirth: DateStringSchema.optional(),
  address: z.object({
    street: z.string().max(200).optional(),
    city: z.string().max(50).optional(),
    state: z.string().max(50).optional(),
    country: z.string().max(50).optional(),
    postalCode: z.string().regex(/^[0-9]{6}$/, 'Invalid postal code').optional(),
  }).optional(),
});

// ============================================================================
// ORDER VALIDATION SCHEMAS
// ============================================================================

/**
 * Order placement validation
 */
export const OrderValidationSchema = z.object({
  symbol: z.string().min(1).max(10).toUpperCase(),
  instrumentId: MongoIdSchema,
  side: z.enum(['BUY', 'SELL']),
  orderType: z.enum(['MARKET', 'LIMIT', 'STOP_LOSS', 'STOP_LOSS_MARKET', 'GTT']),
  quantity: z.number().int().min(1).max(100000),
  price: z.number().positive().max(999999.99),
  stopPrice: z.number().positive().max(999999.99).optional(),
  triggerPrice: z.number().positive().max(999999.99).optional(),
  validity: z.enum(['DAY', 'IOC', 'GTC']).optional(),
  validityDate: DateStringSchema.optional(),
});

/**
 * Validate order side and type combination
 */
export const validateOrderCombination = (data: z.infer<typeof OrderValidationSchema>) => {
  // Validate stop orders have stop price
  if (['STOP_LOSS', 'STOP_LOSS_MARKET'].includes(data.orderType) && !data.stopPrice) {
    throw new Error('Stop price required for stop loss orders');
  }

  // Validate GTT orders have trigger price
  if (data.orderType === 'GTT' && !data.triggerPrice) {
    throw new Error('Trigger price required for GTT orders');
  }

  return true;
};

// ============================================================================
// PORTFOLIO VALIDATION SCHEMAS
// ============================================================================

/**
 * Portfolio holding validation
 */
export const PortfolioHoldingSchema = z.object({
  instrumentId: MongoIdSchema,
  symbol: z.string().min(1).max(10).toUpperCase(),
  quantity: z.number().int().positive(),
  averagePrice: z.number().positive(),
  currentPrice: z.number().positive(),
});

/**
 * Sector breakdown validation
 */
export const SectorBreakdownSchema = z.object({
  sector: z.string().min(1),
  value: z.number().min(0),
  percentage: z.number().min(0).max(100),
});

// ============================================================================
// PROVIDER VALIDATION SCHEMAS
// ============================================================================

/**
 * Provider profile validation
 */
export const ProviderProfileSchema = z.object({
  providerName: z.string().min(3).max(100),
  description: z.string().max(1000).optional(),
  bio: z.string().max(500).optional(),
  experience: z.number().int().min(0).max(100).optional(),
  specialization: z.array(z.string()).optional(),
  subscriptionFee: z.number().min(0),
  performanceFee: z.number().min(0).max(100).optional(),
  isRiskManaged: z.boolean().default(false),
  maxLossPercentage: z.number().min(0).max(100).optional(),
});

/**
 * Risk parameters validation
 */
export const RiskParametersSchema = z.object({
  maxTradesPerDay: z.number().int().positive(),
  maxLossPerDay: z.number().positive(),
  maxPositionSize: z.number().positive(),
  stopLossPercentage: PercentageSchema,
  takeProfitPercentage: PercentageSchema,
});

/**
 * Copy trading allocation validation
 */
export const CopyTradingAllocationSchema = z.object({
  allocationPercentage: z.number().min(1).max(100),
  maxAllocationPerClient: z.number().min(0).max(100).optional(),
});

// ============================================================================
// SUBSCRIPTION VALIDATION SCHEMAS
// ============================================================================

/**
 * Plan feature validation
 */
export const FeatureSchema = z.object({
  featureName: z.string().min(1),
  included: z.boolean(),
  limit: z.number().positive().optional(),
});

/**
 * Plan limits validation
 */
export const PlanLimitsSchema = z.object({
  maxWatchlists: z.number().int().positive(),
  maxOrders: z.number().int().positive(),
  maxProviders: z.number().int().positive(),
  apiCallsPerMonth: z.number().int().positive(),
  dataRetention: z.number().int().positive(),
});

/**
 * Billing address validation
 */
export const BillingAddressSchema = z.object({
  street: z.string().max(200),
  city: z.string().max(50),
  state: z.string().max(50),
  postalCode: z.string().regex(/^[0-9]{6}$/, 'Invalid postal code'),
});

// ============================================================================
// PAYMENT VALIDATION SCHEMAS
// ============================================================================

/**
 * Payment method validation
 */
export const PaymentMethodSchema = z.enum(['CARD', 'UPI', 'NETBANKING', 'WALLET']);

/**
 * Card payment validation
 */
export const CardPaymentSchema = z.object({
  cardNumber: z.string().regex(/^[0-9]{13,19}$/, 'Invalid card number'),
  cardholderName: z.string().min(3).max(100),
  expiryMonth: z.number().int().min(1).max(12),
  expiryYear: z.number().int().min(new Date().getFullYear()),
  cvv: z.string().regex(/^[0-9]{3,4}$/, 'Invalid CVV'),
});

/**
 * UPI payment validation
 */
export const UPIPaymentSchema = z.object({
  upiId: z.string().regex(/^[a-zA-Z0-9._-]+@[a-zA-Z]{2,}$/, 'Invalid UPI ID'),
});

// ============================================================================
// ANALYTICS VALIDATION SCHEMAS
// ============================================================================

/**
 * Date range validation
 */
export const DateRangeSchema = z.object({
  startDate: DateStringSchema,
  endDate: DateStringSchema,
}).refine((data) => new Date(data.startDate) <= new Date(data.endDate), {
  message: 'Start date must be before end date',
  path: ['endDate'],
});

/**
 * Time period validation
 */
export const TimePeriodSchema = z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'YTD', 'ALL']);

/**
 * Metric calculation parameters
 */
export const MetricsParamsSchema = z.object({
  period: TimePeriodSchema.optional(),
  metric: z.enum(['SHARPE_RATIO', 'SORTINO_RATIO', 'XIRR', 'CAGR', 'MAX_DRAWDOWN', 'WIN_RATE', 'PROFIT_FACTOR']).optional(),
  startDate: DateStringSchema.optional(),
  endDate: DateStringSchema.optional(),
});

// ============================================================================
// EXPORT VALIDATION HELPERS
// ============================================================================

/**
 * Validate and transform data
 */
export async function validateData<T>(schema: z.ZodSchema<T>, data: unknown): Promise<T> {
  return schema.parseAsync(data);
}

/**
 * Safe validation (returns result with errors array)
 */
export function validateDataSafe<T>(schema: z.ZodSchema<T>, data: unknown): { success: boolean; data?: T; errors?: Record<string, string[]> } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string[]> = {};
  result.error.errors.forEach((error) => {
    const path = error.path.join('.');
    if (!errors[path]) errors[path] = [];
    errors[path].push(error.message);
  });

  return { success: false, errors };
}

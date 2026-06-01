/**
 * TRADING DTOs
 * Data Transfer Objects for trading endpoints
 */

import { z } from 'zod';

// ============================================================================
// PLACE ORDER DTO
// ============================================================================

export const PlaceOrderSchema = z.object({
  // Instrument
  symbol: z.string().min(1).max(10).toUpperCase(),
  instrumentId: z.string().regex(/^[0-9a-f]{24}$/, 'Invalid instrument ID'),

  // Order details
  side: z.enum(['BUY', 'SELL']),
  orderType: z.enum(['MARKET', 'LIMIT', 'STOP_LOSS', 'STOP_LOSS_MARKET', 'GTT']),
  quantity: z.number().int().min(1).max(100000),
  price: z.number().positive().max(999999.99),

  // Additional for stop orders
  stopPrice: z.number().positive().max(999999.99).optional(),
  triggerPrice: z.number().positive().max(999999.99).optional(),

  // Validity
  validity: z.enum(['DAY', 'IOC', 'GTC']).optional(),
  validityDate: z.string().datetime().optional(),

  // Remarks
  remarks: z.string().max(500).optional(),
});

export type PlaceOrderDTO = z.infer<typeof PlaceOrderSchema>;

// ============================================================================
// MODIFY ORDER DTO
// ============================================================================

export const ModifyOrderSchema = z.object({
  orderId: z.string().regex(/^[0-9a-f]{24}$/),
  quantity: z.number().int().min(1).max(100000).optional(),
  price: z.number().positive().max(999999.99).optional(),
  stopPrice: z.number().positive().max(999999.99).optional(),
});

export type ModifyOrderDTO = z.infer<typeof ModifyOrderSchema>;

// ============================================================================
// CANCEL ORDER DTO
// ============================================================================

export const CancelOrderSchema = z.object({
  orderId: z.string().regex(/^[0-9a-f]{24}$/),
  reason: z.string().max(500).optional(),
});

export type CancelOrderDTO = z.infer<typeof CancelOrderSchema>;

// ============================================================================
// GET ORDERS DTO (Query)
// ============================================================================

export const GetOrdersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'EXECUTED', 'PARTIALLY_FILLED', 'EXPIRED']).optional(),
  symbol: z.string().optional(),
  side: z.enum(['BUY', 'SELL']).optional(),
  orderType: z.enum(['MARKET', 'LIMIT', 'STOP_LOSS', 'STOP_LOSS_MARKET', 'GTT']).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  sortBy: z.enum(['placedAt', 'updatedAt', 'price', 'quantity']).default('placedAt'),
  sortOrder: z.enum(['1', '-1']).default('-1'),
});

export type GetOrdersQueryDTO = z.infer<typeof GetOrdersQuerySchema>;

// ============================================================================
// GET POSITIONS DTO (Query)
// ============================================================================

export const GetPositionsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  symbol: z.string().optional(),
  status: z.enum(['OPEN', 'CLOSED', 'PARTIALLY_CLOSED']).optional(),
  sortBy: z.enum(['currentValue', 'unrealizedPnL', 'unrealizedPnLPercentage', 'openedAt']).default('currentValue'),
  sortOrder: z.enum(['1', '-1']).default('-1'),
});

export type GetPositionsQueryDTO = z.infer<typeof GetPositionsQuerySchema>;

// ============================================================================
// GET PORTFOLIO DTO (Query)
// ============================================================================

export const GetPortfolioQuerySchema = z.object({
  period: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'YTD', 'ALL']).default('ALL'),
});

export type GetPortfolioQueryDTO = z.infer<typeof GetPortfolioQuerySchema>;

// ============================================================================
// GET TRADES DTO (Query)
// ============================================================================

export const GetTradesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['OPEN', 'CLOSED', 'CANCELLED']).optional(),
  symbol: z.string().optional(),
  side: z.enum(['LONG', 'SHORT']).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  sortBy: z.enum(['entryTime', 'exitTime', 'pnl', 'pnlPercentage']).default('entryTime'),
  sortOrder: z.enum(['1', '-1']).default('-1'),
  minPnL: z.number().optional(),
  maxPnL: z.number().optional(),
});

export type GetTradesQueryDTO = z.infer<typeof GetTradesQuerySchema>;

// ============================================================================
// GET ANALYTICS DTO (Query)
// ============================================================================

export const GetAnalyticsQuerySchema = z.object({
  period: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'YTD', 'ALL']).default('ALL'),
  metric: z.enum(['SHARPE_RATIO', 'SORTINO_RATIO', 'XIRR', 'CAGR', 'MAX_DRAWDOWN', 'WIN_RATE', 'PROFIT_FACTOR']).optional(),
});

export type GetAnalyticsQueryDTO = z.infer<typeof GetAnalyticsQuerySchema>;

// ============================================================================
// CLOSE POSITION DTO
// ============================================================================

export const ClosePositionSchema = z.object({
  positionId: z.string().regex(/^[0-9a-f]{24}$/),
  exitType: z.enum(['MARKET', 'LIMIT']),
  price: z.number().positive().max(999999.99).optional(),
  remarks: z.string().max(500).optional(),
});

export type ClosePositionDTO = z.infer<typeof ClosePositionSchema>;

// ============================================================================
// UPDATE PORTFOLIO DTO
// ============================================================================

export const UpdatePortfolioSchema = z.object({
  rebalance: z.boolean().optional(),
  targetAllocation: z.record(z.string(), z.number()).optional(),
});

export type UpdatePortfolioDTO = z.infer<typeof UpdatePortfolioSchema>;

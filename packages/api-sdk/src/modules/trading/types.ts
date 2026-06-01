export type OrderType = 'LIMIT' | 'MARKET' | 'STOP_LOSS' | 'STOP_LIMIT';
export type OrderSide = 'BUY' | 'SELL';
export type OrderStatus = 'PENDING' | 'OPEN' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELLED' | 'REJECTED';

export interface Order {
  id: string;
  userId: string;
  portfolioId: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price: number;
  status: OrderStatus;
  filledQuantity: number;
  averageFillPrice: number;
  totalValue: number;
  fees: number;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface CreateOrderRequest {
  portfolioId: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
  stopPrice?: number;
  expiresAt?: string;
}

export interface CreateOrderResponse {
  order: Order;
  confirmation: OrderConfirmation;
}

export interface OrderConfirmation {
  orderId: string;
  status: OrderStatus;
  estimatedCost: number;
  fees: number;
  total: number;
}

export interface UpdateOrderRequest {
  price?: number;
  quantity?: number;
  stopPrice?: number;
}

export interface CancelOrderRequest {
  reason?: string;
}

export type ExecutionStatus = 'PENDING' | 'FILLED' | 'PARTIAL' | 'FAILED';

export interface Execution {
  id: string;
  orderId: string;
  symbol: string;
  quantity: number;
  price: number;
  commission: number;
  executedAt: string;
  status: ExecutionStatus;
}

export interface Position {
  id: string;
  portfolioId: string;
  symbol: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
  lastUpdated: string;
}

export interface GetOrdersRequest {
  portfolioId: string;
  status?: OrderStatus;
  symbol?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface GetOrdersResponse {
  orders: Order[];
  total: number;
  limit: number;
  offset: number;
}

export interface GetExecutionsRequest {
  portfolioId: string;
  orderId?: string;
  symbol?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface GetExecutionsResponse {
  executions: Execution[];
  total: number;
  limit: number;
  offset: number;
}

export interface GetPositionsRequest {
  portfolioId: string;
  symbol?: string;
}

export interface GetPositionsResponse {
  positions: Position[];
  total: Position['marketValue'];
}

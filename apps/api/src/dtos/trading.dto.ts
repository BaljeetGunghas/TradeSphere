export class CreateOrderRequest {
  symbol!: string;
  exchange!: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  orderType!: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
  side!: 'BUY' | 'SELL';
  quantity!: number;
  price!: number;
  stopPrice?: number;
  expiryDate?: string;
}

export class OrderResponse {
  _id!: string;
  clientId!: string;
  symbol!: string;
  exchange!: string;
  orderType!: string;
  side!: string;
  quantity!: number;
  price!: number;
  status!: string;
  filledQuantity!: number;
  averageExecutionPrice!: number;
  totalValue!: number;
  commission!: number;
  createdAt!: Date;
  updatedAt!: Date;
}

export class ExecuteOrderRequest {
  executionPrice!: number;
  quantity!: number;
  executionMode?: 'MANUAL' | 'AUTOMATED' | 'ALGO';
  brokerTradeId?: string;
  commission?: number;
}

export class ExecutionResponse {
  _id!: string;
  orderId!: string;
  tradeId!: string;
  clientId!: string;
  symbol!: string;
  exchange!: string;
  side!: 'BUY' | 'SELL';
  quantity!: number;
  executionPrice!: number;
  executedAt!: Date;
  executionMode!: string;
  executionStatus!: string;
}

export class PositionResponse {
  _id!: string;
  clientId!: string;
  symbol!: string;
  exchange!: string;
  positionType!: 'INTRADAY' | 'DELIVERY';
  quantity!: number;
  netQuantity!: number;
  averageBuyPrice!: number;
  averageSellPrice!: number;
  marketValue!: number;
  pnl!: number;
  pnlPercent!: number;
  lastPrice!: number;
  isOpen!: boolean;
}

export class PositionSummaryResponse {
  totalOpenPositions!: number;
  totalLongPositions!: number;
  totalShortPositions!: number;
  totalBuyValue!: number;
  totalSellValue!: number;
  totalMarketValue!: number;
  totalPnl!: number;
  totalPnlPercent!: number;
  intradayCount!: number;
  deliveryCount!: number;
}

export class OrderSummaryResponse {
  pending!: number;
  accepted!: number;
  executed!: number;
  partiallyFilled!: number;
  cancelled!: number;
  rejected!: number;
  expired!: number;
  todayOrders!: number;
  totalOrders!: number;
}

export class TradeSummaryResponse {
  buyTrades!: number;
  sellTrades!: number;
  buyQuantity!: number;
  sellQuantity!: number;
  buyValue!: number;
  sellValue!: number;
  totalCommission!: number;
}

export class BracketOrderRequest {
  parentOrder!: {
    symbol: string;
    exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
    orderType: 'MARKET' | 'LIMIT';
    side: 'BUY' | 'SELL';
    quantity: number;
    price: number;
  };
  childOrders!: Array<{
    orderType: 'LIMIT' | 'STOP';
    side: 'BUY' | 'SELL';
    quantity: number;
    price: number;
    stopPrice?: number;
  }>;
}

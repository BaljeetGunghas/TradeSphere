import { TradeSphereClient } from '../../client';
import {
  Order,
  CreateOrderRequest,
  CreateOrderResponse,
  UpdateOrderRequest,
  CancelOrderRequest,
  Execution,
  Position,
  GetOrdersRequest,
  GetOrdersResponse,
  GetExecutionsRequest,
  GetExecutionsResponse,
  GetPositionsRequest,
  GetPositionsResponse,
} from './types';

export class TradingModule {
  constructor(private client: TradeSphereClient) {}

  async createOrder(request: CreateOrderRequest): Promise<CreateOrderResponse> {
    return this.client.post('/trading/orders', request);
  }

  async getOrders(request: GetOrdersRequest): Promise<GetOrdersResponse> {
    const params = {
      portfolioId: request.portfolioId,
      ...(request.status && { status: request.status }),
      ...(request.symbol && { symbol: request.symbol }),
      ...(request.startDate && { startDate: request.startDate }),
      ...(request.endDate && { endDate: request.endDate }),
      ...(request.limit && { limit: request.limit }),
      ...(request.offset && { offset: request.offset }),
    };
    return this.client.get('/trading/orders', { params });
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.client.get(`/trading/orders/${orderId}`);
  }

  async updateOrder(orderId: string, request: UpdateOrderRequest): Promise<Order> {
    return this.client.patch(`/trading/orders/${orderId}`, request);
  }

  async cancelOrder(orderId: string, request?: CancelOrderRequest): Promise<Order> {
    return this.client.post(`/trading/orders/${orderId}/cancel`, request || {});
  }

  async getExecutions(request: GetExecutionsRequest): Promise<GetExecutionsResponse> {
    const params = {
      portfolioId: request.portfolioId,
      ...(request.orderId && { orderId: request.orderId }),
      ...(request.symbol && { symbol: request.symbol }),
      ...(request.startDate && { startDate: request.startDate }),
      ...(request.endDate && { endDate: request.endDate }),
      ...(request.limit && { limit: request.limit }),
      ...(request.offset && { offset: request.offset }),
    };
    return this.client.get('/trading/executions', { params });
  }

  async getExecution(executionId: string): Promise<Execution> {
    return this.client.get(`/trading/executions/${executionId}`);
  }

  async getPositions(request: GetPositionsRequest): Promise<GetPositionsResponse> {
    const params = {
      portfolioId: request.portfolioId,
      ...(request.symbol && { symbol: request.symbol }),
    };
    return this.client.get('/trading/positions', { params });
  }

  async getPosition(portfolioId: string, symbol: string): Promise<Position> {
    return this.client.get(`/trading/positions/${portfolioId}/${symbol}`);
  }

  async getOrderStatistics(portfolioId: string): Promise<{
    totalOrders: number;
    openOrders: number;
    filledOrders: number;
    cancelledOrders: number;
    averageOrderValue: number;
  }> {
    return this.client.get(`/trading/statistics`, {
      params: { portfolioId },
    });
  }
}

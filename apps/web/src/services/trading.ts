import { BaseService } from './base';
import { Order, Position, OrderCreationRequest, PaginatedResponse } from '@/types/client';
import { API_ENDPOINTS } from '@/constants/api';

export class TradingService extends BaseService {
  async getOrders(): Promise<Order[]> {
    return this.get<Order[]>(API_ENDPOINTS.ORDERS.LIST);
  }

  async getOrder(id: string): Promise<Order> {
    return this.get<Order>(API_ENDPOINTS.ORDERS.DETAIL(id));
  }

  async createOrder(request: OrderCreationRequest): Promise<Order> {
    return this.post<Order>(API_ENDPOINTS.ORDERS.CREATE, request);
  }

  async cancelOrder(id: string): Promise<void> {
    await this.post(API_ENDPOINTS.ORDERS.CANCEL(id));
  }

  async getPositions(): Promise<Position[]> {
    return this.get<Position[]>(API_ENDPOINTS.POSITIONS.LIST);
  }

  async getPosition(id: string): Promise<Position> {
    return this.get<Position>(API_ENDPOINTS.POSITIONS.DETAIL(id));
  }
}

export const tradingService = new TradingService();

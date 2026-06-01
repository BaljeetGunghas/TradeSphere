import { Socket } from 'socket.io-client';
import { TradeSphereClient } from '../../client';

export interface RealtimeSubscription {
  namespace: string;
  event: string;
  room: string;
}

export class RealTimeModule {
  private socket: Socket | null = null;

  constructor(private client: TradeSphereClient) {}

  async connect(): Promise<Socket> {
    if (this.socket?.connected) {
      return this.socket;
    }
    this.socket = await this.client.connectSocket();
    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  subscribeToMarketQuotes(symbols: string[], callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.emit('subscribe:market-quotes', { symbols });
    this.socket.on('market:price-update', callback);
  }

  unsubscribeFromMarketQuotes(symbols: string[]): void {
    if (!this.socket) return;
    this.socket.emit('unsubscribe:market-quotes', { symbols });
  }

  subscribeToPortfolio(portfolioId: string, callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.emit('subscribe:portfolio', { portfolioId });
    this.socket.on('portfolio:update', callback);
  }

  unsubscribeFromPortfolio(portfolioId: string): void {
    if (!this.socket) return;
    this.socket.emit('unsubscribe:portfolio', { portfolioId });
  }

  subscribeToOrders(portfolioId: string, callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.emit('subscribe:orders', { portfolioId });
    this.socket.on('order:execution', callback);
  }

  unsubscribeFromOrders(portfolioId: string): void {
    if (!this.socket) return;
    this.socket.emit('unsubscribe:orders', { portfolioId });
  }

  subscribeToNotifications(callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.emit('subscribe:notifications', {});
    this.socket.on('notification:new', callback);
  }

  unsubscribeFromNotifications(): void {
    if (!this.socket) return;
    this.socket.emit('unsubscribe:notifications', {});
  }

  subscribeToLeaderboard(period: string, callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.emit('subscribe:leaderboard', { period });
    this.socket.on('leaderboard:update', callback);
  }

  unsubscribeFromLeaderboard(): void {
    if (!this.socket) return;
    this.socket.emit('unsubscribe:leaderboard', {});
  }

  onConnect(callback: () => void): void {
    if (!this.socket) return;
    this.socket.on('connect', callback);
  }

  onDisconnect(callback: () => void): void {
    if (!this.socket) return;
    this.socket.on('disconnect', callback);
  }

  onError(callback: (error: any) => void): void {
    if (!this.socket) return;
    this.socket.on('error', callback);
  }

  removeListener(event: string): void {
    if (!this.socket) return;
    this.socket.removeAllListeners(event);
  }

  emit(event: string, data: any): void {
    if (!this.socket) return;
    this.socket.emit(event, data);
  }

  on(event: string, callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.on(event, callback);
  }

  once(event: string, callback: (data: any) => void): void {
    if (!this.socket) return;
    this.socket.once(event, callback);
  }
}

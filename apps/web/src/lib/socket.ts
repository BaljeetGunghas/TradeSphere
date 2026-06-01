import io, { Socket } from 'socket.io-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface SocketEventMap {
  // Connection events
  'connect': void;
  'disconnect': void;
  'connect_error': Error;
  'reconnect': void;
  'reconnect_attempt': number;

  // Notification events
  'notification:new': NotificationPayload;
  'notification:read': { id: string };

  // Order events
  'order:created': OrderPayload;
  'order:updated': OrderPayload;
  'order:executed': OrderPayload;
  'order:cancelled': OrderPayload;

  // Portfolio events
  'portfolio:updated': PortfolioPayload;
  'portfolio:value_changed': PortfolioValueChangePayload;

  // Competition events
  'competition:ranking_updated': CompetitionRankingPayload;
  'competition:score_updated': CompetitionScorePayload;

  // Watchlist events
  'watchlist:price_updated': WatchlistPricePayload;
  'watchlist:item_added': WatchlistItemPayload;
  'watchlist:item_removed': WatchlistItemPayload;
}

export interface NotificationPayload {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  createdAt: string;
}

export interface OrderPayload {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
  quantity: number;
  price?: number;
  status: string;
  executedAt?: string;
}

export interface PortfolioPayload {
  id: string;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
  updatedAt: string;
}

export interface PortfolioValueChangePayload {
  portfolioId: string;
  oldValue: number;
  newValue: number;
  change: number;
  changePercent: number;
  timestamp: string;
}

export interface CompetitionRankingPayload {
  competitionId: string;
  rankings: Array<{
    rank: number;
    userId: string;
    username: string;
    score: number;
    portfolioValue: number;
    returns: number;
  }>;
  timestamp: string;
}

export interface CompetitionScorePayload {
  competitionId: string;
  userId: string;
  score: number;
  rank: number;
  timestamp: string;
}

export interface WatchlistPricePayload {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  change: number;
  changePercent: number;
  timestamp: string;
}

export interface WatchlistItemPayload {
  watchlistId: string;
  symbol: string;
  exchange: string;
  addedAt: string;
}

class SocketManager {
  private socket: Socket | null = null;
  private listeners: Map<
    string,
    Set<(data: any) => void>
  > = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private isConnecting = false;

  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnecting) {
        reject(new Error('Connection already in progress'));
        return;
      }

      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.isConnecting = true;

      this.socket = io(API_URL, {
        auth: {
          token,
        },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: this.maxReconnectAttempts,
        transports: ['websocket', 'polling'],
        secure: true,
        rejectUnauthorized: false,
      });

      this.socket.on('connect', () => {
        console.log('Socket.IO connected:', this.socket?.id);
        this.reconnectAttempts = 0;
        this.isConnecting = false;
        this.emit('connect', undefined);
        resolve();
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Socket.IO disconnected:', reason);
        this.emit('disconnect', undefined);
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket.IO connection error:', error);
        this.emit('connect_error', error);
        if (!this.socket?.connected) {
          this.isConnecting = false;
          reject(error);
        }
      });

      this.socket.on('reconnect', () => {
        console.log('Socket.IO reconnected');
        this.emit('reconnect', undefined);
      });

      this.socket.on('reconnect_attempt', (attempt) => {
        this.reconnectAttempts = attempt;
        console.log(`Socket.IO reconnect attempt ${attempt}/${this.maxReconnectAttempts}`);
        this.emit('reconnect_attempt', attempt);
      });

      // Set timeout for connection failure
      const timeout = setTimeout(() => {
        if (!this.socket?.connected && this.isConnecting) {
          this.isConnecting = false;
          reject(new Error('Connection timeout'));
        }
      }, 10000);

      // Override reject to clear timeout
      const originalReject = reject;
      reject = (error: any) => {
        clearTimeout(timeout);
        originalReject(error);
      };
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  on<K extends keyof SocketEventMap>(
    event: K,
    callback: (data: SocketEventMap[K]) => void
  ): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());

      if (this.socket) {
        this.socket.on(event, (data) => {
          const callbacks = this.listeners.get(event);
          if (callbacks) {
            callbacks.forEach((cb) => {
              try {
                cb(data);
              } catch (error) {
                console.error(`Error in Socket.IO listener for ${event}:`, error);
              }
            });
          }
        });
      }
    }

    const callbacks = this.listeners.get(event)!;
    callbacks.add(callback);

    // Return unsubscribe function
    return () => {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  off<K extends keyof SocketEventMap>(event: K, callback: (data: SocketEventMap[K]) => void): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  emit<K extends keyof SocketEventMap>(event: K, data: SocketEventMap[K]): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn(`Socket not connected, cannot emit ${event}`);
    }
  }

  // Subscribe to portfolio updates
  subscribeToPortfolio(portfolioId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('portfolio:subscribe', { portfolioId });
    }
  }

  unsubscribeFromPortfolio(portfolioId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('portfolio:unsubscribe', { portfolioId });
    }
  }

  // Subscribe to watchlist updates
  subscribeToWatchlist(watchlistId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('watchlist:subscribe', { watchlistId });
    }
  }

  unsubscribeFromWatchlist(watchlistId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('watchlist:unsubscribe', { watchlistId });
    }
  }

  // Subscribe to competition updates
  subscribeToCompetition(competitionId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('competition:subscribe', { competitionId });
    }
  }

  unsubscribeFromCompetition(competitionId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('competition:unsubscribe', { competitionId });
    }
  }

  // Subscribe to all notifications
  subscribeToNotifications(): void {
    if (this.socket?.connected) {
      this.socket.emit('notification:subscribe');
    }
  }

  unsubscribeFromNotifications(): void {
    if (this.socket?.connected) {
      this.socket.emit('notification:unsubscribe');
    }
  }

  // Subscribe to order updates
  subscribeToOrders(): void {
    if (this.socket?.connected) {
      this.socket.emit('order:subscribe');
    }
  }

  unsubscribeFromOrders(): void {
    if (this.socket?.connected) {
      this.socket.emit('order:unsubscribe');
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

export const socketManager = new SocketManager();

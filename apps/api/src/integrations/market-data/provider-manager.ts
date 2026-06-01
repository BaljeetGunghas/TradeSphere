import { IMarketDataProvider, QuoteData, SubscriptionOptions } from './types/provider.interface.js';
import { MarketDataProviderFactory } from './provider-factory.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('ProviderManager');

interface ProviderConnection {
  provider: IMarketDataProvider;
  type: string;
  active: boolean;
  subscriptions: Set<string>;
}

export class MarketDataProviderManager {
  private connections: Map<string, ProviderConnection> = new Map();
  private quoteHandlers: Map<string, (quote: QuoteData) => void> = new Map();

  async connectProvider(providerId: string, type: string, config: any): Promise<void> {
    try {
      if (this.connections.has(providerId)) {
        throw new Error(`Provider ${providerId} already connected`);
      }

      const provider = MarketDataProviderFactory.createProvider(type as any, config);

      // Setup event handlers
      provider.on('quote', (quote: QuoteData) => {
        const handler = this.quoteHandlers.get(providerId);
        if (handler) {
          handler(quote);
        }
      });

      provider.on('error', (error: Error) => {
        logger.error(`Error from provider ${providerId}:`, error);
        this.emit('provider-error', { providerId, error });
      });

      provider.on('connected', () => {
        logger.info(`Provider ${providerId} connected`);
        this.emit('provider-connected', { providerId });
      });

      provider.on('disconnected', () => {
        logger.info(`Provider ${providerId} disconnected`);
        this.emit('provider-disconnected', { providerId });
      });

      await provider.connect();

      this.connections.set(providerId, {
        provider,
        type,
        active: true,
        subscriptions: new Set(),
      });

      logger.info(`Provider ${providerId} (${type}) connected successfully`);
    } catch (error) {
      logger.error(`Failed to connect provider ${providerId}:`, error);
      throw error;
    }
  }

  async disconnectProvider(providerId: string): Promise<void> {
    const connection = this.connections.get(providerId);
    if (!connection) {
      throw new Error(`Provider ${providerId} not found`);
    }

    try {
      await connection.provider.disconnect();
      this.connections.delete(providerId);
      this.quoteHandlers.delete(providerId);
      logger.info(`Provider ${providerId} disconnected`);
    } catch (error) {
      logger.error(`Error disconnecting provider ${providerId}:`, error);
      throw error;
    }
  }

  async subscribeToSymbols(providerId: string, symbols: string[], exchange?: string, callback?: (quote: QuoteData) => void): Promise<void> {
    const connection = this.connections.get(providerId);
    if (!connection) {
      throw new Error(`Provider ${providerId} not found`);
    }

    if (!connection.active) {
      throw new Error(`Provider ${providerId} is not active`);
    }

    if (callback) {
      this.quoteHandlers.set(providerId, callback);
    }

    const options: SubscriptionOptions = {
      symbols,
      exchange,
      callback,
    };

    await connection.provider.subscribe(options);
    symbols.forEach(symbol => connection.subscriptions.add(symbol));
    logger.info(`Subscribed to ${symbols.length} symbols on provider ${providerId}`);
  }

  async unsubscribeFromSymbols(providerId: string, symbols: string[]): Promise<void> {
    const connection = this.connections.get(providerId);
    if (!connection) {
      throw new Error(`Provider ${providerId} not found`);
    }

    await connection.provider.unsubscribe(symbols);
    symbols.forEach(symbol => connection.subscriptions.delete(symbol));
    logger.info(`Unsubscribed from ${symbols.length} symbols on provider ${providerId}`);
  }

  async getQuote(providerId: string, symbol: string): Promise<QuoteData> {
    const connection = this.connections.get(providerId);
    if (!connection) {
      throw new Error(`Provider ${providerId} not found`);
    }

    return connection.provider.getQuote(symbol);
  }

  async getHistory(providerId: string, symbol: string, startDate: Date, endDate: Date, interval?: string): Promise<any> {
    const connection = this.connections.get(providerId);
    if (!connection) {
      throw new Error(`Provider ${providerId} not found`);
    }

    return connection.provider.getHistory(symbol, startDate, endDate, interval);
  }

  getProviderStatus(providerId: string): any {
    const connection = this.connections.get(providerId);
    if (!connection) {
      return null;
    }

    const metrics = connection.provider.getMetrics();
    return {
      providerId,
      type: connection.type,
      active: connection.active,
      connected: connection.provider.isConnected(),
      subscriptions: Array.from(connection.subscriptions),
      metrics,
    };
  }

  getAllProviderStatuses(): any[] {
    return Array.from(this.connections.keys()).map(providerId => this.getProviderStatus(providerId));
  }

  async disconnectAll(): Promise<void> {
    const disconnectPromises = Array.from(this.connections.keys()).map(providerId => this.disconnectProvider(providerId));
    await Promise.allSettled(disconnectPromises);
  }

  private eventHandlers: Map<string, Set<Function>> = new Map();

  on(event: string, handler: Function): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)?.add(handler);
  }

  off(event: string, handler: Function): void {
    this.eventHandlers.get(event)?.delete(handler);
  }

  private emit(event: string, data: any): void {
    this.eventHandlers.get(event)?.forEach(handler => {
      try {
        handler(data);
      } catch (error) {
        logger.error(`Error in event handler for ${event}:`, error);
      }
    });
  }
}

import { EventEmitter } from 'events';
import { IMarketDataProvider, QuoteData, HistoricalData, SubscriptionOptions, ProviderConfig, ProviderMetrics } from '../types/provider.interface.js';

export abstract class BaseMarketDataProvider extends EventEmitter implements IMarketDataProvider {
  protected config: ProviderConfig;
  protected connected: boolean = false;
  protected subscribedSymbols: Set<string> = new Set();
  protected messagesReceived: number = 0;
  protected messagesFailed: number = 0;
  protected connectionStartTime: number = 0;

  constructor(config: ProviderConfig) {
    super();
    this.config = config;
  }

  abstract connect(): Promise<void>;
  abstract disconnect(): Promise<void>;
  abstract subscribe(options: SubscriptionOptions): Promise<void>;
  abstract unsubscribe(symbols: string[]): Promise<void>;
  abstract getQuote(symbol: string): Promise<QuoteData>;
  abstract getHistory(symbol: string, startDate: Date, endDate: Date, interval?: string): Promise<HistoricalData>;

  isConnected(): boolean {
    return this.connected;
  }

  getMetrics(): ProviderMetrics {
    return {
      connected: this.connected,
      subscribedSymbols: this.subscribedSymbols.size,
      messagesReceived: this.messagesReceived,
      messagesFailed: this.messagesFailed,
      connectionUptime: this.connectionStartTime ? Date.now() - this.connectionStartTime : 0,
      lastUpdate: new Date(),
    };
  }

  protected incrementMessagesReceived(): void {
    this.messagesReceived++;
  }

  protected incrementMessagesFailed(): void {
    this.messagesFailed++;
  }

  protected trackSubscription(symbols: string[]): void {
    symbols.forEach(symbol => this.subscribedSymbols.add(symbol));
  }

  protected trackUnsubscription(symbols: string[]): void {
    symbols.forEach(symbol => this.subscribedSymbols.delete(symbol));
  }

  protected setConnectionTime(): void {
    this.connectionStartTime = Date.now();
  }

  protected emitQuote(quote: QuoteData): void {
    this.emit('quote', quote);
    this.incrementMessagesReceived();
  }

  protected emitError(error: Error): void {
    this.emit('error', error);
    this.incrementMessagesFailed();
  }
}

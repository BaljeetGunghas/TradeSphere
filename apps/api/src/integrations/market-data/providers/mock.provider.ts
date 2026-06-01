import { BaseMarketDataProvider } from './base.provider.js';
import { QuoteData, HistoricalData, SubscriptionOptions } from '../types/provider.interface.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('MockProvider');

export class MockProvider extends BaseMarketDataProvider {
  private mockData: Map<string, QuoteData> = new Map();
  private updateInterval: NodeJS.Timer | null = null;

  async connect(): Promise<void> {
    this.connected = true;
    this.setConnectionTime();
    logger.info('Mock Provider connected');
    this.emit('connected');

    // Start emitting mock price updates
    this.startMockUpdates();
  }

  async disconnect(): Promise<void> {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.connected = false;
    this.subscribedSymbols.clear();
    logger.info('Mock Provider disconnected');
    this.emit('disconnected');
  }

  async subscribe(options: SubscriptionOptions): Promise<void> {
    if (!this.connected) {
      throw new Error('Not connected to Mock Provider');
    }

    this.trackSubscription(options.symbols);
    logger.info(`Subscribed to ${options.symbols.length} symbols`);

    // Initialize mock data for subscribed symbols
    options.symbols.forEach(symbol => {
      if (!this.mockData.has(symbol)) {
        this.mockData.set(symbol, this.generateMockQuote(symbol, options.exchange || 'NSE'));
      }
    });
  }

  async unsubscribe(symbols: string[]): Promise<void> {
    if (!this.connected) {
      throw new Error('Not connected to Mock Provider');
    }

    this.trackUnsubscription(symbols);
    logger.info(`Unsubscribed from ${symbols.length} symbols`);

    symbols.forEach(symbol => {
      this.mockData.delete(symbol);
    });
  }

  async getQuote(symbol: string): Promise<QuoteData> {
    if (!this.mockData.has(symbol)) {
      this.mockData.set(symbol, this.generateMockQuote(symbol, 'NSE'));
    }
    return this.mockData.get(symbol)!;
  }

  async getHistory(symbol: string, startDate: Date, endDate: Date, interval: string = '1DAY'): Promise<HistoricalData> {
    const candles = [];
    let currentDate = new Date(startDate);

    while (currentDate < endDate) {
      const basePrice = 1000 + Math.random() * 500;
      candles.push({
        timestamp: new Date(currentDate),
        open: basePrice,
        high: basePrice + Math.random() * 50,
        low: basePrice - Math.random() * 50,
        close: basePrice + (Math.random() - 0.5) * 100,
        volume: Math.floor(Math.random() * 10000000),
      });

      // Move to next period based on interval
      if (interval === '1MIN') {
        currentDate.setMinutes(currentDate.getMinutes() + 1);
      } else if (interval === '5MIN') {
        currentDate.setMinutes(currentDate.getMinutes() + 5);
      } else if (interval === '15MIN') {
        currentDate.setMinutes(currentDate.getMinutes() + 15);
      } else if (interval === '30MIN') {
        currentDate.setMinutes(currentDate.getMinutes() + 30);
      } else if (interval === '1HOUR') {
        currentDate.setHours(currentDate.getHours() + 1);
      } else if (interval === '1DAY') {
        currentDate.setDate(currentDate.getDate() + 1);
      }
    }

    return {
      symbol,
      exchange: 'NSE',
      candles,
    };
  }

  private startMockUpdates(): void {
    this.updateInterval = setInterval(() => {
      this.mockData.forEach((quote, symbol) => {
        const updatedQuote = this.generateMockQuote(symbol, quote.exchange);
        this.mockData.set(symbol, updatedQuote);
        this.emitQuote(updatedQuote);
      });
    }, 1000);
  }

  private generateMockQuote(symbol: string, exchange: string): QuoteData {
    const basePrice = 1000 + Math.random() * 2000;
    const volatility = (Math.random() - 0.5) * 100;
    const change = volatility;
    const changePercent = (change / basePrice) * 100;

    return {
      symbol,
      exchange: exchange as any,
      ltp: basePrice + volatility,
      open: basePrice - Math.random() * 50,
      high: basePrice + Math.random() * 100,
      low: basePrice - Math.random() * 100,
      close: basePrice + volatility,
      volume: Math.floor(Math.random() * 10000000),
      oi: Math.floor(Math.random() * 5000000),
      bid: basePrice + volatility - 1,
      bidSize: Math.floor(Math.random() * 10000),
      ask: basePrice + volatility + 1,
      askSize: Math.floor(Math.random() * 10000),
      change,
      changePercent,
      timestamp: new Date(),
    };
  }
}

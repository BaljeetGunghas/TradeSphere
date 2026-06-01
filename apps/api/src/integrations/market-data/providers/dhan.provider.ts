import axios, { AxiosInstance } from 'axios';
import { WebSocket } from 'ws';
import { BaseMarketDataProvider } from './base.provider.js';
import { QuoteData, HistoricalData, SubscriptionOptions, ProviderConfig } from '../types/provider.interface.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('DhanProvider');

interface DhanQuoteData {
  exchangeTokenID: string;
  tradingSymbol: string;
  segment: string;
  lastPrice: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  totalTradedVolume: number;
  openInterest: number;
  bid: number;
  bidQty: number;
  ask: number;
  askQty: number;
  priceChange: number;
  priceChangePercent: number;
  lastTradeTime: number;
}

export class DhanProvider extends BaseMarketDataProvider {
  private httpClient: AxiosInstance;
  private ws: WebSocket | null = null;
  private apiBaseUrl = 'https://api.dhan.co';

  constructor(config: ProviderConfig) {
    super(config);
    this.httpClient = axios.create({
      baseURL: this.apiBaseUrl,
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: config.timeout || 10000,
    });
  }

  async connect(): Promise<void> {
    try {
      // Get WebSocket token
      const wsToken = await this.getWebSocketToken();

      // Connect to WebSocket
      const wsUrl = `wss://feed.dhan.co?token=${wsToken}`;
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        this.connected = true;
        this.setConnectionTime();
        logger.info('Dhan WebSocket connected');
        this.emit('connected');
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const jsonData = JSON.parse(data.toString());
          this.handleQuoteUpdate(jsonData);
        } catch (error) {
          this.emitError(new Error(`Failed to parse Dhan message: ${error}`));
        }
      });

      this.ws.on('error', (error: Error) => {
        this.emitError(error);
      });

      this.ws.on('close', () => {
        this.connected = false;
        logger.info('Dhan WebSocket disconnected');
        this.emit('disconnected');
      });
    } catch (error) {
      throw new Error(`Failed to connect to Dhan: ${error}`);
    }
  }

  async disconnect(): Promise<void> {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.subscribedSymbols.clear();
  }

  async subscribe(options: SubscriptionOptions): Promise<void> {
    if (!this.connected) {
      throw new Error('Not connected to Dhan');
    }

    this.trackSubscription(options.symbols);

    const subscriptionData = {
      RequestCode: 15011,
      InstrumentCount: options.symbols.length,
      InstrumentList: options.symbols.map(symbol => ({
        ExchangeTokenID: symbol,
        Segment: options.exchange || 'NSE',
      })),
      ExchangeTokenID: 0,
    };

    this.ws?.send(JSON.stringify(subscriptionData));
  }

  async unsubscribe(symbols: string[]): Promise<void> {
    if (!this.connected) {
      throw new Error('Not connected to Dhan');
    }

    this.trackUnsubscription(symbols);

    const unsubscriptionData = {
      RequestCode: 15012,
      InstrumentCount: symbols.length,
      InstrumentList: symbols.map(symbol => ({
        ExchangeTokenID: symbol,
        Segment: 'NSE',
      })),
    };

    this.ws?.send(JSON.stringify(unsubscriptionData));
  }

  async getQuote(symbol: string): Promise<QuoteData> {
    try {
      const response = await this.httpClient.get(`/quotes/intraday/NSE/${symbol}`);
      const data: DhanQuoteData = response.data.data;
      return this.transformQuote(data);
    } catch (error) {
      throw new Error(`Failed to get quote from Dhan: ${error}`);
    }
  }

  async getHistory(symbol: string, startDate: Date, endDate: Date, interval: string = '1minute'): Promise<HistoricalData> {
    try {
      const response = await this.httpClient.get(`/charts/historical/candle/NSE/${symbol}`, {
        params: {
          interval,
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
        },
      });

      const candles = response.data.data.map((candle: any) => ({
        timestamp: new Date(candle.timestamp),
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
        volume: candle.volume,
      }));

      return {
        symbol,
        exchange: 'NSE',
        candles,
      };
    } catch (error) {
      throw new Error(`Failed to get history from Dhan: ${error}`);
    }
  }

  private async getWebSocketToken(): Promise<string> {
    try {
      const response = await this.httpClient.post(`/feedToken`, {
        dhanClientID: this.config.userId,
      });
      return response.data.data.feedToken;
    } catch (error) {
      throw new Error(`Failed to get WebSocket token from Dhan: ${error}`);
    }
  }

  private handleQuoteUpdate(data: DhanQuoteData): void {
    const quote = this.transformQuote(data);
    this.emitQuote(quote);
  }

  private transformQuote(data: DhanQuoteData): QuoteData {
    return {
      symbol: data.tradingSymbol,
      exchange: (data.segment as any) || 'NSE',
      ltp: data.lastPrice,
      open: data.openPrice,
      high: data.highPrice,
      low: data.lowPrice,
      close: data.closePrice,
      volume: data.totalTradedVolume,
      oi: data.openInterest,
      bid: data.bid,
      bidSize: data.bidQty,
      ask: data.ask,
      askSize: data.askQty,
      change: data.priceChange,
      changePercent: data.priceChangePercent,
      timestamp: new Date(data.lastTradeTime * 1000),
    };
  }
}

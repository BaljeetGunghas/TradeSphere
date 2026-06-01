import axios, { AxiosInstance } from 'axios';
import { WebSocket } from 'ws';
import { BaseMarketDataProvider } from './base.provider.js';
import { QuoteData, HistoricalData, SubscriptionOptions, ProviderConfig } from '../types/provider.interface.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('ZerodhaProvider');

interface ZerodhaQuoteData {
  instrument_token: number;
  trading_symbol: string;
  exchange_token: number;
  last_price: number;
  open_price: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  oi: number;
  bid: number;
  bid_qty: number;
  ask: number;
  ask_qty: number;
  net_change: number;
  net_change_percent: number;
  timestamp: number;
}

export class ZerodhaProvider extends BaseMarketDataProvider {
  private httpClient: AxiosInstance;
  private ws: WebSocket | null = null;
  private apiBaseUrl = 'https://api.kite.trade';
  private instrumentMap: Map<string, number> = new Map();

  constructor(config: ProviderConfig) {
    super(config);
    this.httpClient = axios.create({
      baseURL: this.apiBaseUrl,
      headers: {
        'X-Kite-Version': '3',
        'Authorization': `token ${config.apiKey}:${config.accessToken}`,
      },
      timeout: config.timeout || 10000,
    });
  }

  async connect(): Promise<void> {
    try {
      // Get instruments master and build token map
      await this.loadInstruments();

      // Connect to WebSocket
      const wsUrl = `wss://ws.kite.trade`;
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        this.connected = true;
        this.setConnectionTime();
        logger.info('Zerodha WebSocket connected');
        this.emit('connected');
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const jsonData = JSON.parse(data.toString());
          this.handleQuoteUpdate(jsonData);
        } catch (error) {
          this.emitError(new Error(`Failed to parse Zerodha message: ${error}`));
        }
      });

      this.ws.on('error', (error: Error) => {
        this.emitError(error);
      });

      this.ws.on('close', () => {
        this.connected = false;
        logger.info('Zerodha WebSocket disconnected');
        this.emit('disconnected');
      });
    } catch (error) {
      throw new Error(`Failed to connect to Zerodha: ${error}`);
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
      throw new Error('Not connected to Zerodha');
    }

    this.trackSubscription(options.symbols);

    // Convert symbols to instrument tokens
    const tokens = options.symbols
      .map(symbol => this.instrumentMap.get(symbol))
      .filter((token): token is number => token !== undefined);

    const subscriptionData = {
      a: 'subscribe',
      v: tokens,
    };

    this.ws?.send(JSON.stringify(subscriptionData));
  }

  async unsubscribe(symbols: string[]): Promise<void> {
    if (!this.connected) {
      throw new Error('Not connected to Zerodha');
    }

    this.trackUnsubscription(symbols);

    const tokens = symbols
      .map(symbol => this.instrumentMap.get(symbol))
      .filter((token): token is number => token !== undefined);

    const unsubscriptionData = {
      a: 'unsubscribe',
      v: tokens,
    };

    this.ws?.send(JSON.stringify(unsubscriptionData));
  }

  async getQuote(symbol: string): Promise<QuoteData> {
    try {
      const token = this.instrumentMap.get(symbol);
      if (!token) {
        throw new Error(`Symbol ${symbol} not found in instrument map`);
      }

      const response = await this.httpClient.get(`/quote`, {
        params: {
          i: `NSE:${symbol}`,
        },
      });

      const quoteData = response.data.data[`NSE:${symbol}`];
      return this.transformQuote(quoteData);
    } catch (error) {
      throw new Error(`Failed to get quote from Zerodha: ${error}`);
    }
  }

  async getHistory(symbol: string, startDate: Date, endDate: Date, interval: string = 'day'): Promise<HistoricalData> {
    try {
      const token = this.instrumentMap.get(symbol);
      if (!token) {
        throw new Error(`Symbol ${symbol} not found in instrument map`);
      }

      const response = await this.httpClient.get(`/instruments/historical/${token}/${interval}`, {
        params: {
          from: startDate.toISOString().split('T')[0],
          to: endDate.toISOString().split('T')[0],
        },
      });

      const candles = response.data.data.candles.map((candle: any) => ({
        timestamp: new Date(candle[0]),
        open: candle[1],
        high: candle[2],
        low: candle[3],
        close: candle[4],
        volume: candle[5],
      }));

      return {
        symbol,
        exchange: 'NSE',
        candles,
      };
    } catch (error) {
      throw new Error(`Failed to get history from Zerodha: ${error}`);
    }
  }

  private async loadInstruments(): Promise<void> {
    try {
      const response = await this.httpClient.get(`/instruments`);
      const instruments = response.data.data;

      instruments.forEach((instrument: any) => {
        this.instrumentMap.set(instrument.tradingsymbol, instrument.instrument_token);
      });

      logger.info(`Loaded ${this.instrumentMap.size} instruments from Zerodha`);
    } catch (error) {
      throw new Error(`Failed to load instruments from Zerodha: ${error}`);
    }
  }

  private handleQuoteUpdate(data: any): void {
    if (data.type === 'quote') {
      const quote = this.transformQuote(data);
      this.emitQuote(quote);
    }
  }

  private transformQuote(data: ZerodhaQuoteData): QuoteData {
    return {
      symbol: data.trading_symbol,
      exchange: 'NSE',
      ltp: data.last_price,
      open: data.open_price,
      high: data.high,
      low: data.low,
      close: data.close,
      volume: data.volume,
      oi: data.oi,
      bid: data.bid,
      bidSize: data.bid_qty,
      ask: data.ask,
      askSize: data.ask_qty,
      change: data.net_change,
      changePercent: data.net_change_percent,
      timestamp: new Date(data.timestamp * 1000),
    };
  }
}

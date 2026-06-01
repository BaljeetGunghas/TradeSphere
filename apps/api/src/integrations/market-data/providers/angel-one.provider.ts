import axios, { AxiosInstance } from 'axios';
import { WebSocket } from 'ws';
import { BaseMarketDataProvider } from './base.provider.js';
import { QuoteData, HistoricalData, SubscriptionOptions, ProviderConfig } from '../types/provider.interface.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('AngelOneProvider');

interface AngelQuoteData {
  exch: string;
  token: string;
  ltp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  oi: number;
  bid: number;
  bidqty: number;
  ask: number;
  askqty: number;
  netprice: number;
  netpricePercent: number;
  ltt: number;
}

export class AngelOneProvider extends BaseMarketDataProvider {
  private httpClient: AxiosInstance;
  private ws: WebSocket | null = null;
  private apiBaseUrl = 'https://apiconnect.angelbroking.com';
  private jwtToken: string = '';

  constructor(config: ProviderConfig) {
    super(config);
    this.httpClient = axios.create({
      baseURL: this.apiBaseUrl,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: config.timeout || 10000,
    });
  }

  async connect(): Promise<void> {
    try {
      // Authenticate and get JWT token
      await this.authenticate();

      // Connect to WebSocket
      const wsUrl = `wss://feeds.angelbroking.com/socket/stream`;
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        this.connected = true;
        this.setConnectionTime();
        logger.info('Angel One WebSocket connected');
        this.emit('connected');
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const jsonData = JSON.parse(data.toString());
          this.handleQuoteUpdate(jsonData);
        } catch (error) {
          this.emitError(new Error(`Failed to parse Angel One message: ${error}`));
        }
      });

      this.ws.on('error', (error: Error) => {
        this.emitError(error);
      });

      this.ws.on('close', () => {
        this.connected = false;
        logger.info('Angel One WebSocket disconnected');
        this.emit('disconnected');
      });
    } catch (error) {
      throw new Error(`Failed to connect to Angel One: ${error}`);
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
      throw new Error('Not connected to Angel One');
    }

    this.trackSubscription(options.symbols);

    const subscriptionData = {
      mode: 'LTP',
      exchangeTokens: {
        [options.exchange || 'NSE']: options.symbols,
      },
    };

    this.ws?.send(JSON.stringify(subscriptionData));
  }

  async unsubscribe(symbols: string[]): Promise<void> {
    if (!this.connected) {
      throw new Error('Not connected to Angel One');
    }

    this.trackUnsubscription(symbols);

    const unsubscriptionData = {
      mode: 'unsubscribe',
      exchangeTokens: {
        NSE: symbols,
      },
    };

    this.ws?.send(JSON.stringify(unsubscriptionData));
  }

  async getQuote(symbol: string): Promise<QuoteData> {
    try {
      const response = await this.httpClient.get(`/rest/secure/quoteApi`, {
        headers: {
          Authorization: `Bearer ${this.jwtToken}`,
        },
        params: {
          exchange: 'NSE',
          token: symbol,
          mode: 'LTP',
        },
      });

      const data: AngelQuoteData = response.data.data;
      return this.transformQuote(data);
    } catch (error) {
      throw new Error(`Failed to get quote from Angel One: ${error}`);
    }
  }

  async getHistory(symbol: string, startDate: Date, endDate: Date, interval: string = '1'): Promise<HistoricalData> {
    try {
      const response = await this.httpClient.get(`/rest/secure/candleData`, {
        headers: {
          Authorization: `Bearer ${this.jwtToken}`,
        },
        params: {
          exchange: 'NSE',
          token: symbol,
          interval,
          fromdate: startDate.toISOString().split('T')[0],
          todate: endDate.toISOString().split('T')[0],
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
      throw new Error(`Failed to get history from Angel One: ${error}`);
    }
  }

  private async authenticate(): Promise<void> {
    try {
      const response = await this.httpClient.post(`/rest/secure/login`, {
        clientcode: this.config.userId,
        password: this.config.apiSecret,
        totp: '', // TOTP would be provided separately
      });

      this.jwtToken = response.data.data.jwtToken;
      this.httpClient.defaults.headers.common['Authorization'] = `Bearer ${this.jwtToken}`;
    } catch (error) {
      throw new Error(`Failed to authenticate with Angel One: ${error}`);
    }
  }

  private handleQuoteUpdate(data: AngelQuoteData): void {
    const quote = this.transformQuote(data);
    this.emitQuote(quote);
  }

  private transformQuote(data: AngelQuoteData): QuoteData {
    return {
      symbol: data.token,
      exchange: (data.exch as any) || 'NSE',
      ltp: data.ltp,
      open: data.open,
      high: data.high,
      low: data.low,
      close: data.close,
      volume: data.volume,
      oi: data.oi,
      bid: data.bid,
      bidSize: data.bidqty,
      ask: data.ask,
      askSize: data.askqty,
      change: data.netprice,
      changePercent: data.netpricePercent,
      timestamp: new Date(data.ltt * 1000),
    };
  }
}

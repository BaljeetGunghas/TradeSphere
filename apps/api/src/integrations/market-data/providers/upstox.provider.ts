import axios, { AxiosInstance } from 'axios';
import { WebSocket } from 'ws';
import { BaseMarketDataProvider } from './base.provider.js';
import { QuoteData, HistoricalData, SubscriptionOptions, ProviderConfig } from '../types/provider.interface.js';
import { createLogger } from '../../../utils/logger.js';

const logger = createLogger('UpstoxProvider');

interface UpstoxQuoteData {
  instrument_key: string;
  exchange_timestamp: number;
  ltp: number;
  open: number;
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
}

export class UpstoxProvider extends BaseMarketDataProvider {
  private httpClient: AxiosInstance;
  private ws: WebSocket | null = null;
  private apiBaseUrl = 'https://api.upstox.com/v2';

  constructor(config: ProviderConfig) {
    super(config);
    this.httpClient = axios.create({
      baseURL: this.apiBaseUrl,
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
        Accept: 'application/json',
      },
      timeout: config.timeout || 10000,
    });
  }

  async connect(): Promise<void> {
    try {
      const wsUrl = await this.getWebSocketUrl();
      this.ws = new WebSocket(wsUrl);

      this.ws.on('open', () => {
        this.connected = true;
        this.setConnectionTime();
        logger.info('Upstox WebSocket connected');
        this.emit('connected');
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const decodedData = this.decodeProtobuf(data);
          if (decodedData) {
            this.handleQuoteUpdate(decodedData);
          }
        } catch (error) {
          this.emitError(new Error(`Failed to decode Upstox message: ${error}`));
        }
      });

      this.ws.on('error', (error: Error) => {
        this.emitError(error);
      });

      this.ws.on('close', () => {
        this.connected = false;
        logger.info('Upstox WebSocket disconnected');
        this.emit('disconnected');
      });
    } catch (error) {
      throw new Error(`Failed to connect to Upstox: ${error}`);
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
      throw new Error('Not connected to Upstox');
    }

    const instrumentKeys = options.symbols.map(symbol => this.symbolToInstrumentKey(symbol, options.exchange || 'NSE'));
    this.trackSubscription(options.symbols);

    const subscriptionMessage = {
      guid: `client-${Date.now()}`,
      method: 'sub',
      data: {
        mode: 'ltpc',
        token_list: instrumentKeys,
      },
    };

    this.ws?.send(JSON.stringify(subscriptionMessage));
  }

  async unsubscribe(symbols: string[]): Promise<void> {
    if (!this.connected) {
      throw new Error('Not connected to Upstox');
    }

    this.trackUnsubscription(symbols);
    const instrumentKeys = symbols.map(symbol => this.symbolToInstrumentKey(symbol, 'NSE'));

    const unsubscriptionMessage = {
      guid: `client-${Date.now()}`,
      method: 'unsub',
      data: {
        mode: 'ltpc',
        token_list: instrumentKeys,
      },
    };

    this.ws?.send(JSON.stringify(unsubscriptionMessage));
  }

  async getQuote(symbol: string): Promise<QuoteData> {
    try {
      const instrumentKey = this.symbolToInstrumentKey(symbol, 'NSE');
      const response = await this.httpClient.get(`/market-quote/ltp`, {
        params: { instrument_key: instrumentKey },
      });

      const data: UpstoxQuoteData = response.data.data[instrumentKey];
      return this.transformQuote(data);
    } catch (error) {
      throw new Error(`Failed to get quote from Upstox: ${error}`);
    }
  }

  async getHistory(symbol: string, startDate: Date, endDate: Date, interval: string = '1day'): Promise<HistoricalData> {
    try {
      const instrumentKey = this.symbolToInstrumentKey(symbol, 'NSE');
      const response = await this.httpClient.get(`/historical-data/candles/${instrumentKey}`, {
        params: {
          interval,
          from_date: startDate.toISOString().split('T')[0],
          to_date: endDate.toISOString().split('T')[0],
        },
      });

      const candles = response.data.data.candles.map((candle: any) => ({
        timestamp: new Date(candle[0] * 1000),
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
      throw new Error(`Failed to get history from Upstox: ${error}`);
    }
  }

  private async getWebSocketUrl(): Promise<string> {
    try {
      const response = await this.httpClient.get('/feed/authorization');
      return response.data.data.authorized_redirect_uri;
    } catch (error) {
      throw new Error(`Failed to get WebSocket URL from Upstox: ${error}`);
    }
  }

  private decodeProtobuf(buffer: Buffer): any {
    // Simplified protobuf decoding for Upstox quote data
    try {
      // This is a placeholder - actual implementation would use protobufjs
      return JSON.parse(buffer.toString());
    } catch {
      return null;
    }
  }

  private handleQuoteUpdate(data: UpstoxQuoteData): void {
    const quote = this.transformQuote(data);
    this.emitQuote(quote);
  }

  private transformQuote(data: UpstoxQuoteData): QuoteData {
    return {
      symbol: data.instrument_key.split('|')[1],
      exchange: data.instrument_key.split('|')[0] as any,
      ltp: data.ltp,
      open: data.open,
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
      timestamp: new Date(data.exchange_timestamp * 1000),
    };
  }

  private symbolToInstrumentKey(symbol: string, exchange: string): string {
    // Upstox format: exchange|instrumentToken
    // This would require instrument token mapping
    return `${exchange}|${symbol}`;
  }
}

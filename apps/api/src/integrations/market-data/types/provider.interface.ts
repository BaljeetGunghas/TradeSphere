export interface QuoteData {
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  ltp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  oi?: number;
  bid: number;
  bidSize: number;
  ask: number;
  askSize: number;
  change: number;
  changePercent: number;
  timestamp: Date;
}

export interface HistoricalData {
  symbol: string;
  exchange: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  candles: Array<{
    timestamp: Date;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
}

export interface SubscriptionOptions {
  symbols: string[];
  exchange?: 'NSE' | 'BSE' | 'MCX' | 'NFO';
  callback?: (quote: QuoteData) => void;
}

export interface ProviderConfig {
  apiKey: string;
  apiSecret?: string;
  accessToken?: string;
  userId?: string;
  broker: string;
  timeout?: number;
  reconnectAttempts?: number;
  reconnectDelay?: number;
}

export interface ProviderMetrics {
  connected: boolean;
  subscribedSymbols: number;
  messagesReceived: number;
  messagesFailed: number;
  connectionUptime: number;
  lastUpdate: Date;
}

export interface IMarketDataProvider {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
  subscribe(options: SubscriptionOptions): Promise<void>;
  unsubscribe(symbols: string[]): Promise<void>;
  getQuote(symbol: string): Promise<QuoteData>;
  getHistory(symbol: string, startDate: Date, endDate: Date, interval?: string): Promise<HistoricalData>;
  getMetrics(): ProviderMetrics;
  on(event: string, handler: (data: any) => void): void;
  off(event: string, handler: (data: any) => void): void;
}

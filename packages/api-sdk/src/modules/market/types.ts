export interface MarketQuote {
  symbol: string;
  lastPrice: number;
  bid: number;
  ask: number;
  volume: number;
  dayChange: number;
  dayChangePercent: number;
  open: number;
  high: number;
  low: number;
  close: number;
  previousClose: number;
  timestamp: string;
}

export interface Instrument {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
  sector?: string;
  industryGroup?: string;
  currency: string;
  lotSize: number;
  pricePrecision: number;
  enabled: boolean;
}

export interface Holiday {
  date: string;
  name: string;
  halfDay?: boolean;
}

export interface MarketStatus {
  status: 'OPEN' | 'CLOSED' | 'PRE_OPEN' | 'AFTER_HOURS';
  nextOpenTime?: string;
  nextCloseTime?: string;
  holidays: Holiday[];
}

export interface ChartData {
  symbol: string;
  period: string;
  data: Array<{
    timestamp: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
}

export interface GetQuotesRequest {
  symbols: string[];
}

export interface GetQuotesResponse {
  quotes: MarketQuote[];
}

export interface GetInstrumentsRequest {
  exchange?: string;
  type?: string;
  sector?: string;
  limit?: number;
  offset?: number;
}

export interface GetInstrumentsResponse {
  instruments: Instrument[];
  total: number;
  limit: number;
  offset: number;
}

export interface GetChartRequest {
  symbol: string;
  period: '1M' | '5M' | '15M' | '30M' | '1H' | '1D' | '1W' | '1MO';
  startDate: string;
  endDate: string;
}

export interface SearchSymbolsRequest {
  query: string;
  type?: string;
  limit?: number;
}

export interface SearchSymbolsResponse {
  results: Array<{
    symbol: string;
    name: string;
    type: string;
  }>;
}

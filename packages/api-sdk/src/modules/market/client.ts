import { TradeSphereClient } from '../../client';
import {
  MarketQuote,
  Instrument,
  Holiday,
  MarketStatus,
  ChartData,
  GetQuotesRequest,
  GetQuotesResponse,
  GetInstrumentsRequest,
  GetInstrumentsResponse,
  GetChartRequest,
  SearchSymbolsRequest,
  SearchSymbolsResponse,
} from './types';

export class MarketModule {
  constructor(private client: TradeSphereClient) {}

  async getQuote(symbol: string): Promise<MarketQuote> {
    return this.client.get(`/market/quotes/${symbol}`);
  }

  async getQuotes(request: GetQuotesRequest): Promise<GetQuotesResponse> {
    return this.client.post('/market/quotes', request);
  }

  async getInstruments(request?: GetInstrumentsRequest): Promise<GetInstrumentsResponse> {
    const params = {
      ...(request?.exchange && { exchange: request.exchange }),
      ...(request?.type && { type: request.type }),
      ...(request?.sector && { sector: request.sector }),
      ...(request?.limit && { limit: request.limit }),
      ...(request?.offset && { offset: request.offset }),
    };
    return this.client.get('/market/instruments', { params });
  }

  async getInstrument(symbol: string): Promise<Instrument> {
    return this.client.get(`/market/instruments/${symbol}`);
  }

  async getMarketStatus(): Promise<MarketStatus> {
    return this.client.get('/market/status');
  }

  async getHolidays(): Promise<Holiday[]> {
    const response = await this.client.get<{ holidays: Holiday[] }>('/market/holidays');
    return response.holidays;
  }

  async getChart(request: GetChartRequest): Promise<ChartData> {
    const params = {
      period: request.period,
      startDate: request.startDate,
      endDate: request.endDate,
    };
    return this.client.get(`/market/charts/${request.symbol}`, { params });
  }

  async searchSymbols(request: SearchSymbolsRequest): Promise<SearchSymbolsResponse> {
    const params = {
      query: request.query,
      ...(request.type && { type: request.type }),
      ...(request.limit && { limit: request.limit }),
    };
    return this.client.get('/market/search', { params });
  }

  async getTopMovers(limit = 10): Promise<{
    gainers: MarketQuote[];
    losers: MarketQuote[];
  }> {
    return this.client.get('/market/top-movers', {
      params: { limit },
    });
  }

  async getTrendingSymbols(limit = 10): Promise<{
    symbols: Array<{
      symbol: string;
      volume: number;
      trend: number;
    }>;
  }> {
    return this.client.get('/market/trending', {
      params: { limit },
    });
  }
}

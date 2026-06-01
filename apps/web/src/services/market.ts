import { BaseService } from './base';
import { MarketQuote, Instrument } from '@/types/client';
import { API_ENDPOINTS } from '@/constants/api';

export interface SearchInstrumentsRequest {
  query: string;
  limit?: number;
}

export class MarketService extends BaseService {
  async getQuotes(symbols: string[]): Promise<MarketQuote[]> {
    return this.get<MarketQuote[]>(API_ENDPOINTS.MARKET.QUOTES, {
      params: { symbols: symbols.join(',') },
    });
  }

  async getQuote(symbol: string): Promise<MarketQuote> {
    return this.get<MarketQuote>(API_ENDPOINTS.MARKET.QUOTE(symbol));
  }

  async getInstruments(query?: string): Promise<Instrument[]> {
    return this.get<Instrument[]>(API_ENDPOINTS.MARKET.INSTRUMENTS, {
      params: query ? { query } : undefined,
    });
  }

  async searchInstruments(request: SearchInstrumentsRequest): Promise<Instrument[]> {
    return this.get<Instrument[]>(API_ENDPOINTS.MARKET.SEARCH, {
      params: request,
    });
  }
}

export const marketService = new MarketService();

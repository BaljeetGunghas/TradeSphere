'use client';

import { useQuery } from '@tanstack/react-query';
import { marketService, SearchInstrumentsRequest } from '@/services';
import { CACHE_TIMES } from '@/constants/api';

export function useMarketQuotes(symbols: string[]) {
  return useQuery({
    queryKey: ['market', 'quotes', symbols],
    queryFn: () => marketService.getQuotes(symbols),
    enabled: symbols.length > 0,
    staleTime: CACHE_TIMES.SHORT,
  });
}

export function useMarketQuote(symbol: string) {
  return useQuery({
    queryKey: ['market', 'quote', symbol],
    queryFn: () => marketService.getQuote(symbol),
    enabled: !!symbol,
    staleTime: CACHE_TIMES.SHORT,
  });
}

export function useInstruments(query?: string) {
  return useQuery({
    queryKey: ['market', 'instruments', query],
    queryFn: () => marketService.getInstruments(query),
    staleTime: CACHE_TIMES.LONG,
  });
}

export function useSearchInstruments(request?: SearchInstrumentsRequest) {
  return useQuery({
    queryKey: ['market', 'search', request?.query],
    queryFn: () => marketService.searchInstruments(request || { query: '' }),
    enabled: !!request?.query,
    staleTime: CACHE_TIMES.LONG,
  });
}

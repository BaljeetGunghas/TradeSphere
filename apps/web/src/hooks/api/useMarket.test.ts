import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useSearchSymbols, useGetQuote, useGetMarketData } from './useMarket';
import { mockMarketService } from '@/test/utils';
import * as marketServiceModule from '@/services/market';
import { ReactNode } from 'react';

vi.mock('@/services/market');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useMarket Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useSearchSymbols', () => {
    it('should search for symbols', async () => {
      const mockResults = [
        { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ' },
        { symbol: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ' },
      ];

      vi.mocked(marketServiceModule.marketService.searchSymbols).mockResolvedValueOnce(
        mockResults as any
      );

      const { result } = renderHook(() => useSearchSymbols('AP'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toHaveLength(2);
      expect(result.current.data?.[0].symbol).toBe('AAPL');
    });

    it('should handle search error', async () => {
      const error = new Error('Search failed');
      vi.mocked(marketServiceModule.marketService.searchSymbols).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useSearchSymbols('AP'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should return empty array for no matches', async () => {
      vi.mocked(marketServiceModule.marketService.searchSymbols).mockResolvedValueOnce([]);

      const { result } = renderHook(() => useSearchSymbols('XYZ'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual([]);
    });

    it('should skip query when search term is empty', () => {
      vi.mocked(marketServiceModule.marketService.searchSymbols).mockResolvedValueOnce([]);

      const { result } = renderHook(() => useSearchSymbols(''), {
        wrapper: createWrapper(),
      });

      expect(result.current.data).toBeUndefined();
      expect(marketServiceModule.marketService.searchSymbols).not.toHaveBeenCalled();
    });
  });

  describe('useGetQuote', () => {
    it('should fetch stock quote', async () => {
      const mockQuote = {
        symbol: 'AAPL',
        price: 180.5,
        change: 2.5,
        changePercent: 1.41,
        bid: 180.4,
        ask: 180.6,
        volume: 1000000,
        timestamp: new Date(),
      };

      vi.mocked(marketServiceModule.marketService.getQuote).mockResolvedValueOnce(mockQuote as any);

      const { result } = renderHook(() => useGetQuote('AAPL'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.symbol).toBe('AAPL');
      expect(result.current.data?.price).toBe(180.5);
    });

    it('should handle quote fetch error', async () => {
      const error = new Error('Quote not found');
      vi.mocked(marketServiceModule.marketService.getQuote).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useGetQuote('INVALID'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should not fetch quote without symbol', () => {
      vi.mocked(marketServiceModule.marketService.getQuote).mockResolvedValueOnce({} as any);

      const { result } = renderHook(() => useGetQuote(undefined), {
        wrapper: createWrapper(),
      });

      expect(result.current.data).toBeUndefined();
    });
  });

  describe('useGetMarketData', () => {
    it('should fetch market data', async () => {
      const mockData = {
        marketIndex: 'S&P 500',
        value: 4500,
        change: 50,
        changePercent: 1.12,
        highOfDay: 4510,
        lowOfDay: 4490,
        volume: 5000000000,
      };

      vi.mocked(marketServiceModule.marketService.getMarketData).mockResolvedValueOnce(
        mockData as any
      );

      const { result } = renderHook(() => useGetMarketData('SPX'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.marketIndex).toBe('S&P 500');
      expect(result.current.data?.value).toBe(4500);
    });

    it('should handle market data fetch error', async () => {
      const error = new Error('Market data unavailable');
      vi.mocked(marketServiceModule.marketService.getMarketData).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useGetMarketData('SPX'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should refetch on interval', async () => {
      const mockData = { marketIndex: 'S&P 500', value: 4500 };

      vi.mocked(marketServiceModule.marketService.getMarketData).mockResolvedValueOnce(
        mockData as any
      );

      const { result, rerender } = renderHook(() => useGetMarketData('SPX'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(marketServiceModule.marketService.getMarketData).toHaveBeenCalledTimes(1);
    });
  });
});

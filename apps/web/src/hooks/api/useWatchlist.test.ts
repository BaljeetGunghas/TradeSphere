import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useWatchlist, useAddToWatchlist, useRemoveFromWatchlist } from './useWatchlist';
import { mockWatchlistService } from '@/test/utils';
import * as watchlistServiceModule from '@/services/watchlist';
import { ReactNode } from 'react';

vi.mock('@/services/watchlist');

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

describe('useWatchlist Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useWatchlist', () => {
    it('should fetch watchlist items', async () => {
      const mockItems = [
        {
          id: '1',
          symbol: 'AAPL',
          exchange: 'NASDAQ',
          name: 'Apple Inc.',
          price: 180.5,
          bid: 180.4,
          ask: 180.6,
        },
        {
          id: '2',
          symbol: 'GOOGL',
          exchange: 'NASDAQ',
          name: 'Alphabet Inc.',
          price: 139.2,
          bid: 139.1,
          ask: 139.3,
        },
      ];

      vi.mocked(watchlistServiceModule.watchlistService.getWatchlist).mockResolvedValueOnce(
        mockItems as any
      );

      const { result } = renderHook(() => useWatchlist(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toHaveLength(2);
      expect(result.current.data?.[0].symbol).toBe('AAPL');
    });

    it('should handle fetch error', async () => {
      const error = new Error('Failed to fetch watchlist');
      vi.mocked(watchlistServiceModule.watchlistService.getWatchlist).mockRejectedValueOnce(
        error
      );

      const { result } = renderHook(() => useWatchlist(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });

    it('should return empty array when no watchlist items', async () => {
      vi.mocked(watchlistServiceModule.watchlistService.getWatchlist).mockResolvedValueOnce([]);

      const { result } = renderHook(() => useWatchlist(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual([]);
    });
  });

  describe('useAddToWatchlist', () => {
    it('should add item to watchlist', async () => {
      const mockItem = {
        id: '1',
        symbol: 'AAPL',
        exchange: 'NASDAQ',
        name: 'Apple Inc.',
        price: 180.5,
      };

      vi.mocked(watchlistServiceModule.watchlistService.addToWatchlist).mockResolvedValueOnce(
        mockItem as any
      );

      const { result } = renderHook(() => useAddToWatchlist(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ symbol: 'AAPL', exchange: 'NASDAQ' });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.symbol).toBe('AAPL');
    });

    it('should handle duplicate symbol error', async () => {
      const error = new Error('Symbol already in watchlist');
      vi.mocked(watchlistServiceModule.watchlistService.addToWatchlist).mockRejectedValueOnce(
        error
      );

      const { result } = renderHook(() => useAddToWatchlist(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ symbol: 'AAPL', exchange: 'NASDAQ' });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should call onSuccess callback', async () => {
      const onSuccess = vi.fn();
      const mockItem = { id: '1', symbol: 'AAPL' };

      vi.mocked(watchlistServiceModule.watchlistService.addToWatchlist).mockResolvedValueOnce(
        mockItem as any
      );

      const { result } = renderHook(() => useAddToWatchlist(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ symbol: 'AAPL', exchange: 'NASDAQ' }, { onSuccess });

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });

  describe('useRemoveFromWatchlist', () => {
    it('should remove item from watchlist', async () => {
      vi.mocked(watchlistServiceModule.watchlistService.removeFromWatchlist).mockResolvedValueOnce(
        undefined
      );

      const { result } = renderHook(() => useRemoveFromWatchlist(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ itemId: '1' });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(watchlistServiceModule.watchlistService.removeFromWatchlist).toHaveBeenCalledWith('1');
    });

    it('should handle remove error', async () => {
      const error = new Error('Item not found');
      vi.mocked(watchlistServiceModule.watchlistService.removeFromWatchlist).mockRejectedValueOnce(
        error
      );

      const { result } = renderHook(() => useRemoveFromWatchlist(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ itemId: '1' });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should call onSuccess callback on removal', async () => {
      const onSuccess = vi.fn();
      vi.mocked(watchlistServiceModule.watchlistService.removeFromWatchlist).mockResolvedValueOnce(
        undefined
      );

      const { result } = renderHook(() => useRemoveFromWatchlist(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ itemId: '1' }, { onSuccess });

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });
});

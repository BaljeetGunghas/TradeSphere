import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRealtimeWatchlist } from './useRealtimeWatchlist';
import { useSocket } from '@/context/SocketContext';

vi.mock('@/context/SocketContext');

describe('useRealtimeWatchlist Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty watchlist', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    expect(result.current.watchlistItems).toEqual([]);
    expect(result.current.prices.size).toBe(0);
  });

  it('should update watchlist price', () => {
    let priceCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:price_updated') {
        priceCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      priceCallback({
        symbol: 'AAPL',
        price: 180.5,
        bid: 180.4,
        ask: 180.6,
        change: 2.5,
        changePercent: 1.41,
      });
    });

    expect(result.current.getPrice('AAPL')).toBe(180.5);
  });

  it('should add item to watchlist', () => {
    let addCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:item_added') {
        addCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      addCallback({
        id: '1',
        symbol: 'AAPL',
        exchange: 'NASDAQ',
        price: 180.5,
      });
    });

    expect(result.current.watchlistItems).toHaveLength(1);
    expect(result.current.watchlistItems[0].symbol).toBe('AAPL');
  });

  it('should remove item from watchlist', () => {
    let addCallback: any;
    let removeCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:item_added') {
        addCallback = callback;
      }
      if (event === 'watchlist:item_removed') {
        removeCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      addCallback({ id: '1', symbol: 'AAPL' });
      addCallback({ id: '2', symbol: 'GOOGL' });
    });

    expect(result.current.watchlistItems).toHaveLength(2);

    act(() => {
      removeCallback({ itemId: '1' });
    });

    expect(result.current.watchlistItems).toHaveLength(1);
    expect(result.current.watchlistItems[0].symbol).toBe('GOOGL');
  });

  it('should get price for symbol', () => {
    let priceCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:price_updated') {
        priceCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      priceCallback({ symbol: 'AAPL', price: 180.5 });
      priceCallback({ symbol: 'GOOGL', price: 139.2 });
    });

    expect(result.current.getPrice('AAPL')).toBe(180.5);
    expect(result.current.getPrice('GOOGL')).toBe(139.2);
  });

  it('should return null for missing price', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    expect(result.current.getPrice('MISSING')).toBeNull();
  });

  it('should get price change', () => {
    let priceCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:price_updated') {
        priceCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      priceCallback({
        symbol: 'AAPL',
        price: 180.5,
        change: 2.5,
        changePercent: 1.41,
      });
    });

    const change = result.current.getPriceChange('AAPL');

    expect(change?.change).toBe(2.5);
    expect(change?.changePercent).toBe(1.41);
  });

  it('should get top movers', () => {
    let priceCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:price_updated') {
        priceCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      priceCallback({ symbol: 'AAPL', changePercent: 2.5 });
      priceCallback({ symbol: 'GOOGL', changePercent: 1.5 });
      priceCallback({ symbol: 'MSFT', changePercent: 3.5 });
    });

    const topMovers = result.current.getTopMovers(2);

    expect(topMovers).toHaveLength(2);
    expect(topMovers[0].symbol).toBe('MSFT');
  });

  it('should handle multiple price updates for same symbol', () => {
    let priceCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:price_updated') {
        priceCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      priceCallback({ symbol: 'AAPL', price: 180 });
      priceCallback({ symbol: 'AAPL', price: 180.5 });
      priceCallback({ symbol: 'AAPL', price: 181 });
    });

    expect(result.current.getPrice('AAPL')).toBe(181);
  });

  it('should calculate negative price change', () => {
    let priceCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:price_updated') {
        priceCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      priceCallback({
        symbol: 'AAPL',
        price: 178,
        change: -2.5,
        changePercent: -1.41,
      });
    });

    const change = result.current.getPriceChange('AAPL');

    expect(change?.change).toBeLessThan(0);
    expect(change?.changePercent).toBeLessThan(0);
  });

  it('should track bid/ask spreads', () => {
    let priceCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'watchlist:price_updated') {
        priceCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeWatchlist());

    act(() => {
      priceCallback({
        symbol: 'AAPL',
        price: 180.5,
        bid: 180.4,
        ask: 180.6,
      });
    });

    const item = result.current.watchlistItems.find((w) => w.symbol === 'AAPL');
    expect(item?.bid).toBe(180.4);
    expect(item?.ask).toBe(180.6);
  });
});

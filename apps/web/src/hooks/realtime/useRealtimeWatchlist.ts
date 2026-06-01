'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  socketManager,
  WatchlistPricePayload,
  WatchlistItemPayload,
} from '@/lib/socket';
import { useSocket } from '@/context/SocketContext';

interface WatchlistPrice extends WatchlistPricePayload {
  isNew?: boolean;
}

interface WatchlistItem {
  symbol: string;
  exchange: string;
  addedAt: string;
  price?: WatchlistPrice;
}

export function useRealtimeWatchlist(watchlistId: string | null) {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [prices, setPrices] = useState<Map<string, WatchlistPrice>>(new Map());
  const { isConnected } = useSocket();

  useEffect(() => {
    if (!isConnected || !watchlistId) {
      return;
    }

    socketManager.subscribeToWatchlist(watchlistId);

    const handlePriceUpdated = (payload: WatchlistPricePayload) => {
      console.log('Watchlist price updated:', payload);

      setPrices((prev) => {
        const newPrices = new Map(prev);
        newPrices.set(payload.symbol, {
          ...payload,
          isNew: true,
        });
        return newPrices;
      });

      // Update items with new price
      setItems((prev) =>
        prev.map((item) =>
          item.symbol === payload.symbol
            ? {
                ...item,
                price: {
                  ...payload,
                  isNew: true,
                },
              }
            : item
        )
      );

      // Clear isNew flag after 1 second
      setTimeout(() => {
        setPrices((prev) => {
          const newPrices = new Map(prev);
          const current = newPrices.get(payload.symbol);
          if (current) {
            newPrices.set(payload.symbol, { ...current, isNew: false });
          }
          return newPrices;
        });
      }, 1000);
    };

    const handleItemAdded = (payload: WatchlistItemPayload) => {
      console.log('Watchlist item added:', payload);
      setItems((prev) => [
        ...prev,
        {
          symbol: payload.symbol,
          exchange: payload.exchange,
          addedAt: payload.addedAt,
        },
      ]);
    };

    const handleItemRemoved = (payload: WatchlistItemPayload) => {
      console.log('Watchlist item removed:', payload);
      setItems((prev) => prev.filter((item) => item.symbol !== payload.symbol));
      setPrices((prev) => {
        const newPrices = new Map(prev);
        newPrices.delete(payload.symbol);
        return newPrices;
      });
    };

    const unsubPrice = socketManager.on('watchlist:price_updated', handlePriceUpdated);
    const unsubAdd = socketManager.on('watchlist:item_added', handleItemAdded);
    const unsubRemove = socketManager.on('watchlist:item_removed', handleItemRemoved);

    return () => {
      unsubPrice();
      unsubAdd();
      unsubRemove();
      socketManager.unsubscribeFromWatchlist(watchlistId);
    };
  }, [isConnected, watchlistId]);

  const getPrice = useCallback(
    (symbol: string) => {
      return prices.get(symbol) || null;
    },
    [prices]
  );

  const getPriceChange = useCallback(
    (symbol: string) => {
      const price = prices.get(symbol);
      if (!price) return null;

      return {
        change: price.change,
        changePercent: price.changePercent,
        isNegative: price.change < 0,
        isPositive: price.change > 0,
      };
    },
    [prices]
  );

  const getTopMovers = useCallback(
    (limit = 5, type: 'gainers' | 'losers' = 'gainers') => {
      const sorted = Array.from(prices.values()).sort((a, b) => {
        if (type === 'gainers') {
          return b.changePercent - a.changePercent;
        }
        return a.changePercent - b.changePercent;
      });

      return sorted.slice(0, limit);
    },
    [prices]
  );

  return {
    items,
    prices,
    getPrice,
    getPriceChange,
    getTopMovers,
  };
}

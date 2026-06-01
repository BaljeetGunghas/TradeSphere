'use client';

import { useEffect, useState, useCallback } from 'react';
import { socketManager, PortfolioPayload, PortfolioValueChangePayload } from '@/lib/socket';
import { useSocket } from '@/context/SocketContext';

interface PortfolioUpdate extends PortfolioPayload {
  lastUpdatedAt: string;
}

export function useRealtimePortfolio(portfolioId: string | null) {
  const [portfolio, setPortfolio] = useState<PortfolioUpdate | null>(null);
  const [valueHistory, setValueHistory] = useState<PortfolioValueChangePayload[]>([]);
  const { isConnected } = useSocket();

  useEffect(() => {
    if (!isConnected || !portfolioId) {
      return;
    }

    socketManager.subscribeToPortfolio(portfolioId);

    const handlePortfolioUpdated = (payload: PortfolioPayload) => {
      console.log('Portfolio updated:', payload);
      setPortfolio({
        ...payload,
        lastUpdatedAt: new Date().toISOString(),
      });
    };

    const handleValueChanged = (payload: PortfolioValueChangePayload) => {
      console.log('Portfolio value changed:', payload);
      setValueHistory((prev) => [payload, ...prev].slice(0, 100)); // Keep last 100 updates

      // Update portfolio value
      setPortfolio((prev) =>
        prev
          ? {
              ...prev,
              marketValue: payload.newValue,
              gainLoss: payload.change,
              gainLossPercent: payload.changePercent,
              lastUpdatedAt: payload.timestamp,
            }
          : null
      );
    };

    const unsubUpdate = socketManager.on('portfolio:updated', handlePortfolioUpdated);
    const unsubValue = socketManager.on('portfolio:value_changed', handleValueChanged);

    return () => {
      unsubUpdate();
      unsubValue();
      socketManager.unsubscribeFromPortfolio(portfolioId);
    };
  }, [isConnected, portfolioId]);

  const getValueChange = useCallback(() => {
    if (!portfolio || valueHistory.length === 0) {
      return null;
    }

    const lastChange = valueHistory[0];
    return {
      change: lastChange.change,
      changePercent: lastChange.changePercent,
      timestamp: lastChange.timestamp,
    };
  }, [portfolio, valueHistory]);

  return {
    portfolio,
    valueHistory,
    getValueChange,
  };
}

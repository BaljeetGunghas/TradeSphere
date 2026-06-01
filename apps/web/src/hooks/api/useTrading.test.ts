import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCreateOrder, useGetOrders, useCancelOrder } from './useTrading';
import { mockTradingService } from '@/test/utils';
import * as tradingServiceModule from '@/services/trading';
import { ReactNode } from 'react';

vi.mock('@/services/trading');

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

describe('useTrading Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useCreateOrder', () => {
    it('should create order successfully', async () => {
      const mockOrder = {
        id: 'order-1',
        symbol: 'AAPL',
        type: 'BUY',
        quantity: 10,
        price: 150,
        status: 'PENDING',
        createdAt: new Date(),
      };

      vi.mocked(tradingServiceModule.tradingService.createOrder).mockResolvedValueOnce(
        mockOrder as any
      );

      const { result } = renderHook(() => useCreateOrder(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        portfolioId: '1',
        symbol: 'AAPL',
        type: 'BUY',
        quantity: 10,
        price: 150,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.id).toBe('order-1');
      expect(result.current.data?.symbol).toBe('AAPL');
    });

    it('should handle order creation error', async () => {
      const error = new Error('Insufficient funds');
      vi.mocked(tradingServiceModule.tradingService.createOrder).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useCreateOrder(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        portfolioId: '1',
        symbol: 'AAPL',
        type: 'BUY',
        quantity: 10,
        price: 150,
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });

    it('should call onSuccess callback', async () => {
      const onSuccess = vi.fn();
      const mockOrder = {
        id: 'order-1',
        symbol: 'AAPL',
        type: 'BUY',
        quantity: 10,
        price: 150,
        status: 'PENDING',
      };

      vi.mocked(tradingServiceModule.tradingService.createOrder).mockResolvedValueOnce(
        mockOrder as any
      );

      const { result } = renderHook(() => useCreateOrder(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(
        {
          portfolioId: '1',
          symbol: 'AAPL',
          type: 'BUY',
          quantity: 10,
          price: 150,
        },
        { onSuccess }
      );

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });

  describe('useGetOrders', () => {
    it('should fetch orders for portfolio', async () => {
      const mockOrders = [
        {
          id: 'order-1',
          symbol: 'AAPL',
          type: 'BUY',
          quantity: 10,
          price: 150,
          status: 'FILLED',
        },
        {
          id: 'order-2',
          symbol: 'GOOGL',
          type: 'SELL',
          quantity: 5,
          price: 2800,
          status: 'FILLED',
        },
      ];

      vi.mocked(tradingServiceModule.tradingService.getOrders).mockResolvedValueOnce(
        mockOrders as any
      );

      const { result } = renderHook(() => useGetOrders('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toHaveLength(2);
      expect(result.current.data?.[0].symbol).toBe('AAPL');
    });

    it('should handle fetch error', async () => {
      const error = new Error('Failed to fetch orders');
      vi.mocked(tradingServiceModule.tradingService.getOrders).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useGetOrders('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should return empty array when no orders', async () => {
      vi.mocked(tradingServiceModule.tradingService.getOrders).mockResolvedValueOnce([]);

      const { result } = renderHook(() => useGetOrders('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual([]);
    });
  });

  describe('useCancelOrder', () => {
    it('should cancel order successfully', async () => {
      vi.mocked(tradingServiceModule.tradingService.cancelOrder).mockResolvedValueOnce(
        undefined
      );

      const { result } = renderHook(() => useCancelOrder(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ orderId: 'order-1' });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(tradingServiceModule.tradingService.cancelOrder).toHaveBeenCalledWith('order-1');
    });

    it('should handle cancel error', async () => {
      const error = new Error('Order cannot be cancelled');
      vi.mocked(tradingServiceModule.tradingService.cancelOrder).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useCancelOrder(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ orderId: 'order-1' });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should call onSuccess callback on cancel', async () => {
      const onSuccess = vi.fn();
      vi.mocked(tradingServiceModule.tradingService.cancelOrder).mockResolvedValueOnce(
        undefined
      );

      const { result } = renderHook(() => useCancelOrder(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ orderId: 'order-1' }, { onSuccess });

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });
});

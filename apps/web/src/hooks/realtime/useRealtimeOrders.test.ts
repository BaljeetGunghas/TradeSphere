import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRealtimeOrders } from './useRealtimeOrders';
import { useSocket } from '@/context/SocketContext';

vi.mock('@/context/SocketContext');

describe('useRealtimeOrders Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty orders', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    expect(result.current.orders).toEqual([]);
    expect(result.current.recentOrderUpdate).toBeNull();
  });

  it('should add order on order:created event', async () => {
    let orderCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'order:created') {
        orderCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    const newOrder = {
      id: 'order-1',
      symbol: 'AAPL',
      type: 'BUY',
      quantity: 10,
      price: 150,
      status: 'PENDING',
    };

    act(() => {
      orderCallback(newOrder);
    });

    expect(result.current.orders).toHaveLength(1);
    expect(result.current.orders[0].id).toBe('order-1');
    expect(result.current.recentOrderUpdate?.type).toBe('CREATED');
  });

  it('should update order on order:updated event', async () => {
    let orderCallback: any;
    let updateCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'order:created') {
        orderCallback = callback;
      }
      if (event === 'order:updated') {
        updateCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    // Create initial order
    act(() => {
      orderCallback({
        id: 'order-1',
        symbol: 'AAPL',
        status: 'PENDING',
      });
    });

    // Update order
    act(() => {
      updateCallback({
        id: 'order-1',
        symbol: 'AAPL',
        status: 'FILLED',
      });
    });

    expect(result.current.orders[0].status).toBe('FILLED');
    expect(result.current.recentOrderUpdate?.type).toBe('UPDATED');
  });

  it('should remove order on order:cancelled event', async () => {
    let orderCallback: any;
    let cancelCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'order:created') {
        orderCallback = callback;
      }
      if (event === 'order:cancelled') {
        cancelCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    act(() => {
      orderCallback({ id: 'order-1', status: 'PENDING' });
      orderCallback({ id: 'order-2', status: 'PENDING' });
    });

    expect(result.current.orders).toHaveLength(2);

    // Cancel order
    act(() => {
      cancelCallback({ id: 'order-1' });
    });

    expect(result.current.orders).toHaveLength(1);
    expect(result.current.orders[0].id).toBe('order-2');
  });

  it('should get order status correctly', () => {
    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'order:created') {
        callback({
          id: 'order-1',
          symbol: 'AAPL',
          status: 'FILLED',
        });
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    const status = result.current.getOrderStatus('order-1');
    expect(status).toBe('FILLED');
  });

  it('should return null for non-existent order', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    const status = result.current.getOrderStatus('non-existent');
    expect(status).toBeNull();
  });

  it('should track recent order update', async () => {
    let createdCallback: any;
    let executedCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'order:created') {
        createdCallback = callback;
      }
      if (event === 'order:executed') {
        executedCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    act(() => {
      createdCallback({ id: 'order-1', symbol: 'AAPL' });
    });

    expect(result.current.recentOrderUpdate?.orderId).toBe('order-1');
    expect(result.current.recentOrderUpdate?.type).toBe('CREATED');

    act(() => {
      executedCallback({ id: 'order-1', symbol: 'AAPL' });
    });

    expect(result.current.recentOrderUpdate?.type).toBe('EXECUTED');
  });

  it('should handle multiple order updates', async () => {
    let orderCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'order:created') {
        orderCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeOrders());

    // Create multiple orders
    act(() => {
      orderCallback({ id: 'order-1', symbol: 'AAPL', type: 'BUY' });
      orderCallback({ id: 'order-2', symbol: 'GOOGL', type: 'SELL' });
      orderCallback({ id: 'order-3', symbol: 'MSFT', type: 'BUY' });
    });

    expect(result.current.orders).toHaveLength(3);
    expect(result.current.orders.map((o) => o.symbol)).toEqual([
      'AAPL',
      'GOOGL',
      'MSFT',
    ]);
  });
});

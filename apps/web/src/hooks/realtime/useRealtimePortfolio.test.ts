import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRealtimePortfolio } from './useRealtimePortfolio';
import { useSocket } from '@/context/SocketContext';

vi.mock('@/context/SocketContext');

describe('useRealtimePortfolio Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize portfolio state', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimePortfolio());

    expect(result.current.portfolio).toBeDefined();
    expect(result.current.valueHistory).toEqual([]);
  });

  it('should handle portfolio update event', async () => {
    let updateCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'portfolio:updated') {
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

    const { result } = renderHook(() => useRealtimePortfolio());

    const update = {
      totalValue: 52000,
      cash: 12000,
      investedAmount: 40000,
      gain: 2000,
      gainPercent: 4,
    };

    act(() => {
      updateCallback(update);
    });

    expect(result.current.portfolio.totalValue).toBe(52000);
    expect(result.current.portfolio.cash).toBe(12000);
  });

  it('should track value history', () => {
    let valueCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'portfolio:value_changed') {
        valueCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimePortfolio());

    act(() => {
      valueCallback({ timestamp: new Date('2024-01-01'), value: 50000 });
      valueCallback({ timestamp: new Date('2024-01-02'), value: 51000 });
      valueCallback({ timestamp: new Date('2024-01-03'), value: 52000 });
    });

    expect(result.current.valueHistory).toHaveLength(3);
    expect(result.current.valueHistory[0].value).toBe(50000);
    expect(result.current.valueHistory[2].value).toBe(52000);
  });

  it('should limit value history to last 100 entries', () => {
    let valueCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'portfolio:value_changed') {
        valueCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimePortfolio());

    // Add 110 entries
    act(() => {
      for (let i = 0; i < 110; i++) {
        valueCallback({ timestamp: new Date(), value: 50000 + i * 100 });
      }
    });

    expect(result.current.valueHistory.length).toBeLessThanOrEqual(100);
  });

  it('should get value change', () => {
    let updateCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'portfolio:updated') {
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

    const { result } = renderHook(() => useRealtimePortfolio());

    act(() => {
      updateCallback({ totalValue: 52000, gain: 2000, gainPercent: 4 });
    });

    const change = result.current.getValueChange();

    expect(change.gain).toBe(2000);
    expect(change.gainPercent).toBe(4);
  });

  it('should calculate positive returns', () => {
    let updateCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'portfolio:updated') {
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

    const { result } = renderHook(() => useRealtimePortfolio());

    act(() => {
      updateCallback({
        totalValue: 55000,
        gain: 5000,
        gainPercent: 10,
      });
    });

    const change = result.current.getValueChange();

    expect(change.gain).toBeGreaterThan(0);
    expect(change.gainPercent).toBeGreaterThan(0);
  });

  it('should calculate negative returns', () => {
    let updateCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'portfolio:updated') {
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

    const { result } = renderHook(() => useRealtimePortfolio());

    act(() => {
      updateCallback({
        totalValue: 45000,
        gain: -5000,
        gainPercent: -10,
      });
    });

    const change = result.current.getValueChange();

    expect(change.gain).toBeLessThan(0);
    expect(change.gainPercent).toBeLessThan(0);
  });

  it('should track multiple updates', () => {
    let updateCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'portfolio:updated') {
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

    const { result } = renderHook(() => useRealtimePortfolio());

    act(() => {
      updateCallback({ totalValue: 50000, gain: 0, gainPercent: 0 });
      updateCallback({ totalValue: 51000, gain: 1000, gainPercent: 2 });
      updateCallback({ totalValue: 52000, gain: 2000, gainPercent: 4 });
    });

    expect(result.current.portfolio.totalValue).toBe(52000);
  });

  it('should handle empty history', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimePortfolio());

    expect(result.current.valueHistory).toEqual([]);
  });
});

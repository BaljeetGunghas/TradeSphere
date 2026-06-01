import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRealtimeNotifications } from './useRealtimeNotifications';
import { useSocket } from '@/context/SocketContext';

vi.mock('@/context/SocketContext');

describe('useRealtimeNotifications Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty notifications', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeNotifications());

    expect(result.current.notifications).toEqual([]);
    expect(result.current.unreadCount).toBe(0);
  });

  it('should add new notification', async () => {
    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'notification:new') {
        setTimeout(() => {
          callback({
            id: 'notif-1',
            type: 'INFO',
            message: 'Test notification',
            read: false,
            timestamp: new Date(),
          });
        }, 0);
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeNotifications());

    await waitFor(() => {
      expect(result.current.notifications).toHaveLength(1);
    });

    expect(result.current.notifications[0].id).toBe('notif-1');
    expect(result.current.unreadCount).toBe(1);
  });

  it('should track unread count', async () => {
    let notificationCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'notification:new') {
        notificationCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeNotifications());

    // Add multiple notifications
    act(() => {
      notificationCallback({
        id: 'notif-1',
        type: 'INFO',
        message: 'First notification',
        read: false,
        timestamp: new Date(),
      });
      notificationCallback({
        id: 'notif-2',
        type: 'SUCCESS',
        message: 'Second notification',
        read: false,
        timestamp: new Date(),
      });
    });

    expect(result.current.unreadCount).toBe(2);

    // Mark first as read
    act(() => {
      result.current.markAsRead('notif-1');
    });

    expect(result.current.unreadCount).toBe(1);
  });

  it('should mark all as read', async () => {
    let notificationCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'notification:new') {
        notificationCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeNotifications());

    // Add notifications
    act(() => {
      notificationCallback({ id: 'notif-1', read: false });
      notificationCallback({ id: 'notif-2', read: false });
      notificationCallback({ id: 'notif-3', read: false });
    });

    expect(result.current.unreadCount).toBe(3);

    // Mark all as read
    act(() => {
      result.current.markAllAsRead();
    });

    expect(result.current.unreadCount).toBe(0);
    expect(result.current.notifications.every((n) => n.read)).toBe(true);
  });

  it('should clear single notification', async () => {
    let notificationCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'notification:new') {
        notificationCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeNotifications());

    act(() => {
      notificationCallback({ id: 'notif-1', message: 'Test' });
    });

    expect(result.current.notifications).toHaveLength(1);

    act(() => {
      result.current.clearNotification('notif-1');
    });

    expect(result.current.notifications).toHaveLength(0);
  });

  it('should clear all notifications', async () => {
    let notificationCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'notification:new') {
        notificationCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeNotifications());

    act(() => {
      notificationCallback({ id: 'notif-1' });
      notificationCallback({ id: 'notif-2' });
    });

    expect(result.current.notifications).toHaveLength(2);

    act(() => {
      result.current.clearAll();
    });

    expect(result.current.notifications).toHaveLength(0);
  });

  it('should handle different notification types', async () => {
    let notificationCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'notification:new') {
        notificationCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeNotifications());

    act(() => {
      notificationCallback({ id: 'info', type: 'INFO' });
      notificationCallback({ id: 'success', type: 'SUCCESS' });
      notificationCallback({ id: 'warning', type: 'WARNING' });
      notificationCallback({ id: 'error', type: 'ERROR' });
    });

    expect(result.current.notifications).toHaveLength(4);
    expect(result.current.notifications.map((n) => n.type)).toEqual([
      'INFO',
      'SUCCESS',
      'WARNING',
      'ERROR',
    ]);
  });
});

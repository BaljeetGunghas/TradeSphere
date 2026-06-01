'use client';

import { useEffect, useState, useCallback } from 'react';
import { socketManager, NotificationPayload } from '@/lib/socket';
import { useSocket } from '@/context/SocketContext';

interface RealtimeNotification extends NotificationPayload {
  isNew: boolean;
}

export function useRealtimeNotifications() {
  const [notifications, setNotifications] = useState<RealtimeNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isConnected } = useSocket();

  useEffect(() => {
    if (!isConnected) {
      return;
    }

    socketManager.subscribeToNotifications();

    const handleNewNotification = (payload: NotificationPayload) => {
      console.log('New notification received:', payload);
      setNotifications((prev) => [
        {
          ...payload,
          isNew: true,
        },
        ...prev,
      ]);
      setUnreadCount((prev) => prev + 1);
    };

    const unsubscribe = socketManager.on('notification:new', handleNewNotification);

    return () => {
      unsubscribe();
      socketManager.unsubscribeFromNotifications();
    };
  }, [isConnected]);

  const markAsRead = useCallback(
    (notificationId: string) => {
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId
            ? { ...n, isNew: false }
            : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      socketManager.emit('notification:read', { id: notificationId });
    },
    []
  );

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isNew: false })));
    setUnreadCount(0);
  }, []);

  const clearNotification = useCallback((notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
    clearAll,
  };
}

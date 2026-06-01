'use client';

import { useEffect, useState, useCallback } from 'react';
import { socketManager, OrderPayload } from '@/lib/socket';
import { useSocket } from '@/context/SocketContext';

export function useRealtimeOrders() {
  const [orders, setOrders] = useState<OrderPayload[]>([]);
  const [recentOrderUpdate, setRecentOrderUpdate] = useState<OrderPayload | null>(null);
  const { isConnected } = useSocket();

  useEffect(() => {
    if (!isConnected) {
      return;
    }

    socketManager.subscribeToOrders();

    const handleOrderCreated = (payload: OrderPayload) => {
      console.log('Order created:', payload);
      setOrders((prev) => [payload, ...prev]);
      setRecentOrderUpdate(payload);
    };

    const handleOrderUpdated = (payload: OrderPayload) => {
      console.log('Order updated:', payload);
      setOrders((prev) =>
        prev.map((order) => (order.id === payload.id ? payload : order))
      );
      setRecentOrderUpdate(payload);
    };

    const handleOrderExecuted = (payload: OrderPayload) => {
      console.log('Order executed:', payload);
      setOrders((prev) =>
        prev.map((order) => (order.id === payload.id ? payload : order))
      );
      setRecentOrderUpdate(payload);
    };

    const handleOrderCancelled = (payload: OrderPayload) => {
      console.log('Order cancelled:', payload);
      setOrders((prev) =>
        prev.map((order) => (order.id === payload.id ? payload : order))
      );
      setRecentOrderUpdate(payload);
    };

    const unsubCreate = socketManager.on('order:created', handleOrderCreated);
    const unsubUpdate = socketManager.on('order:updated', handleOrderUpdated);
    const unsubExecute = socketManager.on('order:executed', handleOrderExecuted);
    const unsubCancel = socketManager.on('order:cancelled', handleOrderCancelled);

    return () => {
      unsubCreate();
      unsubUpdate();
      unsubExecute();
      unsubCancel();
      socketManager.unsubscribeFromOrders();
    };
  }, [isConnected]);

  const getOrderStatus = useCallback((orderId: string) => {
    return orders.find((o) => o.id === orderId);
  }, [orders]);

  return {
    orders,
    recentOrderUpdate,
    getOrderStatus,
  };
}

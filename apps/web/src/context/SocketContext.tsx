'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { socketManager } from '@/lib/socket';
import { useClientAuthStore } from '@/lib/store';

interface SocketContextType {
  isConnected: boolean;
  isConnecting: boolean;
  error: Error | null;
}

const SocketContext = createContext<SocketContextType>({
  isConnected: false,
  isConnecting: false,
  error: null,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const token = useClientAuthStore((state) => state.token);

  useEffect(() => {
    if (!token) {
      if (isConnected) {
        socketManager.disconnect();
        setIsConnected(false);
      }
      return;
    }

    const connect = async () => {
      setIsConnecting(true);
      try {
        await socketManager.connect(token);
        setIsConnected(true);
        setError(null);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        console.error('Failed to connect to Socket.IO:', error);
      } finally {
        setIsConnecting(false);
      }
    };

    connect();

    // Setup listeners
    const unsubscribeConnect = socketManager.on('connect', () => {
      setIsConnected(true);
      setError(null);
    });

    const unsubscribeDisconnect = socketManager.on('disconnect', () => {
      setIsConnected(false);
    });

    const unsubscribeError = socketManager.on('connect_error', (err) => {
      setError(err);
    });

    return () => {
      unsubscribeConnect();
      unsubscribeDisconnect();
      unsubscribeError();
    };
  }, [token, isConnected]);

  return (
    <SocketContext.Provider value={{ isConnected, isConnecting, error }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
}

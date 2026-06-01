'use client';

import { useEffect } from 'react';
import { useAutoTokenRefresh } from '@/hooks/api';

/**
 * TokenRefreshManager handles automatic token refresh
 * Should be placed at the root level of the app
 */
export function TokenRefreshManager() {
  useAutoTokenRefresh();

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      // Any cleanup if needed
    };
  }, []);

  return null;
}

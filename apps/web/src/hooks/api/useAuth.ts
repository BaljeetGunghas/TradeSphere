'use client';

import { useMutation, useQuery, useQueryClient, useEffect } from '@tanstack/react-query';
import { authService } from '@/services';
import { ClientAuthResponse } from '@/types/client';
import { useClientAuthStore } from '@/lib/store';
import { sessionManager } from '@/lib/session';

export function useLogin() {
  const queryClient = useQueryClient();
  const setUser = useClientAuthStore((state) => state.setUser);
  const setToken = useClientAuthStore((state) => state.setToken);

  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      authService.login(credentials.email, credentials.password),
    onSuccess: (data: ClientAuthResponse) => {
      setToken(data.accessToken);
      setUser(data.user);

      // Store session metadata
      if (data.expiresIn) {
        sessionManager.setTokenMetadata(data.expiresIn, data.refreshToken);
      }

      queryClient.setQueryData(['auth', 'currentUser'], data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const logout = useClientAuthStore((state) => state.logout);

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      logout();
      sessionManager.clearSession();
      queryClient.clear();
    },
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ['auth', 'currentUser'],
    queryFn: () => authService.getCurrentUser(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useRefreshToken() {
  const setUser = useClientAuthStore((state) => state.setUser);
  const setToken = useClientAuthStore((state) => state.setToken);

  return useMutation({
    mutationFn: () => authService.refreshToken(),
    onSuccess: (data: ClientAuthResponse) => {
      setToken(data.accessToken);
      setUser(data.user);

      // Update session metadata
      if (data.expiresIn) {
        sessionManager.setTokenMetadata(data.expiresIn, data.refreshToken);
      }
    },
  });
}

/**
 * Hook to setup automatic token refresh
 * Call this in your root layout or app component
 */
export function useAutoTokenRefresh() {
  const { mutate: refreshToken } = useRefreshToken();

  useEffect(() => {
    const handleTokenRefresh = async () => {
      return new Promise<void>((resolve) => {
        refreshToken(undefined, {
          onSuccess: () => resolve(),
          onError: () => resolve(),
        });
      });
    };

    sessionManager.setupAutoRefresh(handleTokenRefresh);

    return () => {
      sessionManager.clearAutoRefresh();
    };
  }, [refreshToken]);
}

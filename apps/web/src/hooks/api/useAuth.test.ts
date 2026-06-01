import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLogin, useLogout, useCurrentUser, useRefreshToken } from './useAuth';
import { mockAuthService } from '@/test/utils';
import * as authServiceModule from '@/services/auth';
import { ReactNode } from 'react';

vi.mock('@/services/auth');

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

describe('useAuth Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useLogin', () => {
    it('should mutate with credentials', async () => {
      vi.mocked(authServiceModule.authService.login).mockResolvedValueOnce({
        accessToken: 'test-token',
        user: mockAuthService.login.mock.results[0].value.user,
      } as any);

      const { result } = renderHook(() => useLogin(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        email: 'test@example.com',
        password: 'password123',
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });

    it('should handle login error', async () => {
      const error = new Error('Invalid credentials');
      vi.mocked(authServiceModule.authService.login).mockRejectedValueOnce(
        error
      );

      const { result } = renderHook(() => useLogin(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        email: 'test@example.com',
        password: 'wrong',
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should call onSuccess callback', async () => {
      const onSuccess = vi.fn();
      vi.mocked(authServiceModule.authService.login).mockResolvedValueOnce({
        accessToken: 'test-token',
        user: mockAuthService.login.mock.results[0].value.user,
      } as any);

      const { result } = renderHook(() => useLogin(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(
        {
          email: 'test@example.com',
          password: 'password123',
        },
        { onSuccess }
      );

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });
  });

  describe('useLogout', () => {
    it('should call logout service', async () => {
      vi.mocked(authServiceModule.authService.logout).mockResolvedValueOnce(
        undefined
      );

      const { result } = renderHook(() => useLogout(), {
        wrapper: createWrapper(),
      });

      result.current.mutate();

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });

    it('should handle logout error', async () => {
      const error = new Error('Logout failed');
      vi.mocked(authServiceModule.authService.logout).mockRejectedValueOnce(
        error
      );

      const { result } = renderHook(() => useLogout(), {
        wrapper: createWrapper(),
      });

      result.current.mutate();

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });

  describe('useCurrentUser', () => {
    it('should fetch current user', async () => {
      vi.mocked(
        authServiceModule.authService.getCurrentUser
      ).mockResolvedValueOnce(mockAuthService.login.mock.results[0].value.user);

      const { result } = renderHook(() => useCurrentUser(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.email).toBe('test@example.com');
    });

    it('should handle fetch error', async () => {
      const error = new Error('Fetch failed');
      vi.mocked(
        authServiceModule.authService.getCurrentUser
      ).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useCurrentUser(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });

  describe('useRefreshToken', () => {
    it('should refresh token', async () => {
      vi.mocked(authServiceModule.authService.refreshToken).mockResolvedValueOnce({
        accessToken: 'new-token',
        user: mockAuthService.login.mock.results[0].value.user,
      } as any);

      const { result } = renderHook(() => useRefreshToken(), {
        wrapper: createWrapper(),
      });

      result.current.mutate();

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });

    it('should handle refresh error', async () => {
      const error = new Error('Refresh failed');
      vi.mocked(authServiceModule.authService.refreshToken).mockRejectedValueOnce(
        error
      );

      const { result } = renderHook(() => useRefreshToken(), {
        wrapper: createWrapper(),
      });

      result.current.mutate();

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });
});

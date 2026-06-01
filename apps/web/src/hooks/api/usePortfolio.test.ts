import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { usePortfolios, usePortfolioDetails, usePortfolioHistory } from './usePortfolio';
import { mockPortfolioService } from '@/test/utils';
import * as portfolioServiceModule from '@/services/portfolio';
import { ReactNode } from 'react';

vi.mock('@/services/portfolio');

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

describe('usePortfolio Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('usePortfolios', () => {
    it('should fetch list of portfolios', async () => {
      const mockPortfolios = [
        {
          id: '1',
          name: 'Main Portfolio',
          totalValue: 50000,
          cash: 10000,
          investedAmount: 40000,
        },
        {
          id: '2',
          name: 'Savings Portfolio',
          totalValue: 25000,
          cash: 5000,
          investedAmount: 20000,
        },
      ];

      vi.mocked(portfolioServiceModule.portfolioService.getPortfolios).mockResolvedValueOnce(
        mockPortfolios as any
      );

      const { result } = renderHook(() => usePortfolios(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toHaveLength(2);
      expect(result.current.data?.[0].name).toBe('Main Portfolio');
    });

    it('should handle fetch error', async () => {
      const error = new Error('Failed to fetch portfolios');
      vi.mocked(portfolioServiceModule.portfolioService.getPortfolios).mockRejectedValueOnce(
        error
      );

      const { result } = renderHook(() => usePortfolios(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toBeDefined();
    });

    it('should return empty array when no portfolios', async () => {
      vi.mocked(portfolioServiceModule.portfolioService.getPortfolios).mockResolvedValueOnce([]);

      const { result } = renderHook(() => usePortfolios(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual([]);
    });
  });

  describe('usePortfolioDetails', () => {
    it('should fetch portfolio details by id', async () => {
      const mockDetails = {
        id: '1',
        name: 'Main Portfolio',
        totalValue: 50000,
        cash: 10000,
        investedAmount: 40000,
        holdingsList: [
          {
            symbol: 'AAPL',
            quantity: 10,
            averagePrice: 150,
            currentPrice: 180,
            totalValue: 1800,
          },
        ],
      };

      vi.mocked(
        portfolioServiceModule.portfolioService.getPortfolioDetails
      ).mockResolvedValueOnce(mockDetails as any);

      const { result } = renderHook(() => usePortfolioDetails('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.name).toBe('Main Portfolio');
      expect(result.current.data?.holdingsList).toHaveLength(1);
    });

    it('should handle fetch error for portfolio details', async () => {
      const error = new Error('Portfolio not found');
      vi.mocked(
        portfolioServiceModule.portfolioService.getPortfolioDetails
      ).mockRejectedValueOnce(error);

      const { result } = renderHook(() => usePortfolioDetails('invalid'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });

    it('should not fetch if id is undefined', () => {
      vi.mocked(
        portfolioServiceModule.portfolioService.getPortfolioDetails
      ).mockResolvedValueOnce({} as any);

      const { result } = renderHook(() => usePortfolioDetails(undefined), {
        wrapper: createWrapper(),
      });

      expect(result.current.data).toBeUndefined();
    });
  });

  describe('usePortfolioHistory', () => {
    it('should fetch portfolio history', async () => {
      const mockHistory = [
        { timestamp: new Date('2024-01-01'), value: 50000 },
        { timestamp: new Date('2024-01-02'), value: 51000 },
        { timestamp: new Date('2024-01-03'), value: 49500 },
      ];

      vi.mocked(
        portfolioServiceModule.portfolioService.getPortfolioHistory
      ).mockResolvedValueOnce(mockHistory as any);

      const { result } = renderHook(() => usePortfolioHistory('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toHaveLength(3);
      expect(result.current.data?.[1].value).toBe(51000);
    });

    it('should handle fetch error for history', async () => {
      const error = new Error('History unavailable');
      vi.mocked(
        portfolioServiceModule.portfolioService.getPortfolioHistory
      ).mockRejectedValueOnce(error);

      const { result } = renderHook(() => usePortfolioHistory('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
    });
  });
});

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { portfolioService } from '@/services';
import { CACHE_TIMES } from '@/constants/api';

export function usePortfolios() {
  return useQuery({
    queryKey: ['portfolios'],
    queryFn: () => portfolioService.getPortfolios(),
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function usePortfolio(id: string) {
  return useQuery({
    queryKey: ['portfolios', id],
    queryFn: () => portfolioService.getPortfolio(id),
    enabled: !!id,
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function usePortfolioHoldings(portfolioId: string) {
  return useQuery({
    queryKey: ['portfolios', portfolioId, 'holdings'],
    queryFn: () => portfolioService.getPortfolioHoldings(portfolioId),
    enabled: !!portfolioId,
    staleTime: CACHE_TIMES.SHORT,
  });
}

export function usePortfolioPerformance(portfolioId: string) {
  return useQuery({
    queryKey: ['portfolios', portfolioId, 'performance'],
    queryFn: () => portfolioService.getPortfolioPerformance(portfolioId),
    enabled: !!portfolioId,
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function useInvalidatePortfolios() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['portfolios'] });
  };
}

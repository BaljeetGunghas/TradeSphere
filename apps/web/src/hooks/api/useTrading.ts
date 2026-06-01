'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tradingService } from '@/services';
import { OrderCreationRequest } from '@/types/client';
import { CACHE_TIMES } from '@/constants/api';

export function useOrders() {
  return useQuery({
    queryKey: ['orders'],
    queryFn: () => tradingService.getOrders(),
    staleTime: CACHE_TIMES.SHORT,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => tradingService.getOrder(id),
    enabled: !!id,
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: OrderCreationRequest) => tradingService.createOrder(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) => tradingService.cancelOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function usePositions() {
  return useQuery({
    queryKey: ['positions'],
    queryFn: () => tradingService.getPositions(),
    staleTime: CACHE_TIMES.SHORT,
  });
}

export function usePosition(id: string) {
  return useQuery({
    queryKey: ['positions', id],
    queryFn: () => tradingService.getPosition(id),
    enabled: !!id,
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

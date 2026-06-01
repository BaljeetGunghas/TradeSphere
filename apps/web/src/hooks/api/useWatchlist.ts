'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { watchlistService, CreateWatchlistRequest, UpdateWatchlistRequest } from '@/services';
import { CACHE_TIMES } from '@/constants/api';

export function useWatchlists() {
  return useQuery({
    queryKey: ['watchlists'],
    queryFn: () => watchlistService.getWatchlists(),
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function useWatchlist(id: string) {
  return useQuery({
    queryKey: ['watchlists', id],
    queryFn: () => watchlistService.getWatchlist(id),
    enabled: !!id,
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function useCreateWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateWatchlistRequest) => watchlistService.createWatchlist(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlists'] });
    },
  });
}

export function useUpdateWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, request }: { id: string; request: UpdateWatchlistRequest }) =>
      watchlistService.updateWatchlist(id, request),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['watchlists'] });
      queryClient.invalidateQueries({ queryKey: ['watchlists', id] });
    },
  });
}

export function useDeleteWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => watchlistService.deleteWatchlist(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlists'] });
    },
  });
}

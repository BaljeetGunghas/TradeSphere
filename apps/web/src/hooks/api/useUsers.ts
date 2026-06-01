'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService, UserProfileUpdate, UserSettings } from '@/services';
import { CACHE_TIMES } from '@/constants/api';

export function useUserProfile() {
  return useQuery({
    queryKey: ['users', 'profile'],
    queryFn: () => userService.getProfile(),
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function useUpdateUserProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UserProfileUpdate) => userService.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'profile'] });
    },
  });
}

export function useUserSettings() {
  return useQuery({
    queryKey: ['users', 'settings'],
    queryFn: () => userService.getSettings(),
    staleTime: CACHE_TIMES.MEDIUM,
  });
}

export function useUpdateUserSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: Partial<UserSettings>) => userService.updateSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', 'settings'] });
    },
  });
}

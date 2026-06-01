'use client';

import { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/api';
import { DashboardSkeleton } from './Skeletons';

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const { data: user, isLoading, error } = useCurrentUser();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error || !user) {
    // Redirect to login if not authenticated
    if (typeof window !== 'undefined') {
      router.push('/login');
    }
    return null;
  }

  return <>{children}</>;
}

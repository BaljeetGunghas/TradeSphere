'use client';

import React from 'react';
import { useCurrentUser } from '@/hooks/api';
import { Permission, hasAnyPermission, hasAllPermission } from '@/lib/permissions';

interface PermissionGuardProps {
  permissions: Permission | Permission[];
  requireAll?: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function PermissionGuard({
  permissions,
  requireAll = false,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return fallback;
  }

  if (!user || !user.riskProfile) {
    return fallback;
  }

  const perms = Array.isArray(permissions) ? permissions : [permissions];
  const hasAccess = requireAll
    ? hasAllPermissions(user.riskProfile, perms)
    : hasAnyPermission(user.riskProfile as any, perms);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

interface ProtectedRouteProps {
  requiredPermissions: Permission[];
  requireAll?: boolean;
  children: React.ReactNode;
}

export function ProtectedRoute({
  requiredPermissions,
  requireAll = false,
  children,
}: ProtectedRouteProps) {
  return (
    <PermissionGuard permissions={requiredPermissions} requireAll={requireAll}>
      {children}
    </PermissionGuard>
  );
}

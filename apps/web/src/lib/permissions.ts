import { UserRole } from '@/types/client';

export enum Permission {
  // Trading
  VIEW_ORDERS = 'orders:view',
  CREATE_ORDER = 'orders:create',
  CANCEL_ORDER = 'orders:cancel',

  // Portfolio
  VIEW_PORTFOLIO = 'portfolio:view',
  EDIT_PORTFOLIO = 'portfolio:edit',

  // Watchlist
  VIEW_WATCHLIST = 'watchlist:view',
  MANAGE_WATCHLIST = 'watchlist:manage',

  // Market
  VIEW_MARKET = 'market:view',

  // Analytics
  VIEW_ANALYTICS = 'analytics:view',

  // Competitions
  VIEW_COMPETITIONS = 'competitions:view',
  PARTICIPATE_COMPETITIONS = 'competitions:participate',

  // Learning
  VIEW_LEARNING = 'learning:view',
  ACCESS_COURSES = 'learning:courses',

  // AI
  USE_AI = 'ai:use',

  // Notifications
  VIEW_NOTIFICATIONS = 'notifications:view',

  // Settings
  EDIT_SETTINGS = 'settings:edit',

  // Admin
  ADMIN_PANEL = 'admin:panel',
  MANAGE_USERS = 'admin:users',
  VIEW_REPORTS = 'admin:reports',
}

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  CLIENT: [
    Permission.VIEW_ORDERS,
    Permission.CREATE_ORDER,
    Permission.CANCEL_ORDER,
    Permission.VIEW_PORTFOLIO,
    Permission.EDIT_PORTFOLIO,
    Permission.VIEW_WATCHLIST,
    Permission.MANAGE_WATCHLIST,
    Permission.VIEW_MARKET,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_COMPETITIONS,
    Permission.PARTICIPATE_COMPETITIONS,
    Permission.VIEW_LEARNING,
    Permission.ACCESS_COURSES,
    Permission.USE_AI,
    Permission.VIEW_NOTIFICATIONS,
    Permission.EDIT_SETTINGS,
  ],
  PROVIDER: [
    Permission.VIEW_ORDERS,
    Permission.VIEW_PORTFOLIO,
    Permission.VIEW_MARKET,
    Permission.VIEW_ANALYTICS,
    Permission.VIEW_NOTIFICATIONS,
    Permission.EDIT_SETTINGS,
  ],
  ADMIN: Object.values(Permission),
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}

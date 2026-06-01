export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  API_VERSION: 'v1',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
} as const;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  USERS: {
    PROFILE: '/users/profile',
    UPDATE: '/users/profile',
    SETTINGS: '/users/settings',
  },
  PORTFOLIO: {
    LIST: '/portfolios',
    DETAIL: (id: string) => `/portfolios/${id}`,
    HOLDINGS: (id: string) => `/portfolios/${id}/holdings`,
    PERFORMANCE: (id: string) => `/portfolios/${id}/performance`,
  },
  ORDERS: {
    LIST: '/orders',
    DETAIL: (id: string) => `/orders/${id}`,
    CREATE: '/orders',
    CANCEL: (id: string) => `/orders/${id}/cancel`,
  },
  POSITIONS: {
    LIST: '/positions',
    DETAIL: (id: string) => `/positions/${id}`,
  },
  WATCHLISTS: {
    LIST: '/watchlists',
    DETAIL: (id: string) => `/watchlists/${id}`,
    CREATE: '/watchlists',
    UPDATE: (id: string) => `/watchlists/${id}`,
    DELETE: (id: string) => `/watchlists/${id}`,
  },
  MARKET: {
    QUOTES: '/market/quotes',
    QUOTE: (symbol: string) => `/market/quotes/${symbol}`,
    INSTRUMENTS: '/market/instruments',
    SEARCH: '/market/search',
  },
  PROVIDERS: {
    LIST: '/providers',
    DETAIL: (id: string) => `/providers/${id}`,
  },
  CLIENTS: {
    LIST: '/clients',
    DETAIL: (id: string) => `/clients/${id}`,
  },
  COMPETITIONS: {
    LIST: '/competitions',
    DETAIL: (id: string) => `/competitions/${id}`,
    LEADERBOARD: (id: string) => `/competitions/${id}/leaderboard`,
  },
  LEARNING: {
    COURSES: '/learning/courses',
    COURSE: (id: string) => `/learning/courses/${id}`,
    PROGRESS: '/learning/progress',
  },
  AI: {
    INSIGHTS: '/ai/insights',
    RECOMMENDATIONS: '/ai/recommendations',
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
    DELETE: (id: string) => `/notifications/${id}`,
  },
  SUBSCRIPTIONS: {
    LIST: '/subscriptions',
    CURRENT: '/subscriptions/current',
    UPGRADE: '/subscriptions/upgrade',
  },
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    PORTFOLIO: '/analytics/portfolio',
    PERFORMANCE: '/analytics/performance',
  },
  REPORTS: {
    LIST: '/reports',
    GENERATE: '/reports/generate',
    DOWNLOAD: (id: string) => `/reports/${id}/download`,
  },
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Unauthorized. Please login again.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT: 'Request timeout. Please try again.',
  INVALID_REQUEST: 'Invalid request. Please check your input.',
} as const;

export const CACHE_TIMES = {
  SHORT: 1000 * 60, // 1 minute
  MEDIUM: 1000 * 60 * 5, // 5 minutes
  LONG: 1000 * 60 * 30, // 30 minutes
} as const;

import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SocketProvider } from '@/context/SocketContext';
import { vi } from 'vitest';

// Create a custom render function that includes providers
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

interface ExtendedRenderOptions extends Omit<RenderOptions, 'queries'> {
  client?: QueryClient;
  socket?: boolean;
}

export function renderWithProviders(
  ui: ReactElement,
  {
    client = createTestQueryClient(),
    socket = false,
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    let content = (
      <QueryClientProvider client={client}>
        {children}
      </QueryClientProvider>
    );

    if (socket) {
      content = (
        <SocketProvider>
          {content}
        </SocketProvider>
      );
    }

    return content;
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

// Mock Socket Manager
export const mockSocketManager = {
  connect: vi.fn().mockResolvedValue(undefined),
  disconnect: vi.fn(),
  isConnected: vi.fn().mockReturnValue(false),
  on: vi.fn().mockReturnValue(() => {}),
  off: vi.fn(),
  emit: vi.fn(),
  subscribeToPortfolio: vi.fn(),
  unsubscribeFromPortfolio: vi.fn(),
  subscribeToWatchlist: vi.fn(),
  unsubscribeFromWatchlist: vi.fn(),
  subscribeToCompetition: vi.fn(),
  unsubscribeFromCompetition: vi.fn(),
  subscribeToNotifications: vi.fn(),
  unsubscribeFromNotifications: vi.fn(),
  subscribeToOrders: vi.fn(),
  unsubscribeFromOrders: vi.fn(),
  getSocket: vi.fn().mockReturnValue(null),
};

// Mock Authentication Store
export const mockAuthStore = {
  user: {
    id: 'test-user-id',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    riskProfile: 'MODERATE' as const,
    investmentExperience: 'INTERMEDIATE' as const,
    accountStatus: 'ACTIVE',
    kycStatus: 'APPROVED' as const,
    createdAt: new Date().toISOString(),
  },
  token: 'test-token-123',
  isAuthenticated: true,
  setUser: vi.fn(),
  setToken: vi.fn(),
  logout: vi.fn(),
};

// Mock API Services
export const mockAuthService = {
  login: vi.fn().mockResolvedValue({
    accessToken: 'test-token',
    user: mockAuthStore.user,
  }),
  logout: vi.fn().mockResolvedValue(undefined),
  refreshToken: vi.fn().mockResolvedValue({
    accessToken: 'new-test-token',
    user: mockAuthStore.user,
  }),
  getCurrentUser: vi.fn().mockResolvedValue(mockAuthStore.user),
};

export const mockPortfolioService = {
  getPortfolios: vi.fn().mockResolvedValue([
    {
      id: 'portfolio-1',
      name: 'Main Portfolio',
      totalCapital: 100000,
      currentCapital: 95000,
      availableCapital: 50000,
      usedCapital: 45000,
      investedCapital: 45000,
      marketValue: 105000,
      gainLoss: 5000,
      gainLossPercent: 5,
      xirr: 8.5,
      cagr: 10.2,
      sharpeRatio: 1.5,
      sortinoRatio: 2.1,
      beta: 0.95,
      alpha: 2.3,
      maxDrawdown: -15,
      volatility: 18.5,
      status: 'ACTIVE' as const,
      createdAt: new Date().toISOString(),
    },
  ]),
  getPortfolio: vi.fn().mockResolvedValue({
    id: 'portfolio-1',
    name: 'Main Portfolio',
    marketValue: 105000,
    gainLoss: 5000,
    gainLossPercent: 5,
  }),
  getPortfolioHoldings: vi.fn().mockResolvedValue([]),
  getPortfolioPerformance: vi.fn().mockResolvedValue({
    xirr: 8.5,
    cagr: 10.2,
    sharpeRatio: 1.5,
  }),
};

export const mockTradingService = {
  getOrders: vi.fn().mockResolvedValue([]),
  getOrder: vi.fn().mockResolvedValue(null),
  createOrder: vi.fn().mockResolvedValue({ id: 'order-1' }),
  cancelOrder: vi.fn().mockResolvedValue(undefined),
  getPositions: vi.fn().mockResolvedValue([]),
  getPosition: vi.fn().mockResolvedValue(null),
};

export const mockWatchlistService = {
  getWatchlists: vi.fn().mockResolvedValue([]),
  getWatchlist: vi.fn().mockResolvedValue(null),
  createWatchlist: vi.fn().mockResolvedValue({ id: 'watchlist-1' }),
  updateWatchlist: vi.fn().mockResolvedValue(null),
  deleteWatchlist: vi.fn().mockResolvedValue(undefined),
};

export const mockMarketService = {
  getQuotes: vi.fn().mockResolvedValue([]),
  getQuote: vi.fn().mockResolvedValue(null),
  getInstruments: vi.fn().mockResolvedValue([]),
  searchInstruments: vi.fn().mockResolvedValue([]),
};

export const mockNotificationService = {
  getNotifications: vi.fn().mockResolvedValue([]),
  markAsRead: vi.fn().mockResolvedValue(undefined),
  markAllAsRead: vi.fn().mockResolvedValue(undefined),
  deleteNotification: vi.fn().mockResolvedValue(undefined),
};

export const mockUserService = {
  getProfile: vi.fn().mockResolvedValue(mockAuthStore.user),
  updateProfile: vi.fn().mockResolvedValue(mockAuthStore.user),
  getSettings: vi.fn().mockResolvedValue({
    emailNotifications: true,
    pushNotifications: true,
    marketAlerts: true,
    theme: 'light' as const,
  }),
  updateSettings: vi.fn().mockResolvedValue({}),
};

// Re-export testing library utilities
export * from '@testing-library/react';
export { userEvent } from '@testing-library/user-event';

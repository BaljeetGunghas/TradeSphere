import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ClientUser, Portfolio } from '@/types/client';

interface ClientAuthState {
  user: ClientUser | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: ClientUser | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useClientAuthStore = create<ClientAuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: user !== null }),
      setToken: (token) => set({ token }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'client-auth-storage',
      partialize: (state) => ({ token: state.token }),
    }
  )
);

interface ClientUIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  selectedPortfolio: string | null;
  setSelectedPortfolio: (id: string | null) => void;
}

export const useClientUIStore = create<ClientUIState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  selectedPortfolio: null,
  setSelectedPortfolio: (id) => set({ selectedPortfolio: id }),
}));

interface ClientDataState {
  portfolios: Portfolio[];
  setPortfolios: (portfolios: Portfolio[]) => void;
}

export const useClientDataStore = create<ClientDataState>((set) => ({
  portfolios: [],
  setPortfolios: (portfolios) => set({ portfolios }),
}));

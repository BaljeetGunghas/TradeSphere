import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Provider } from '@/types/provider';

interface ProviderAuthState {
  user: any | null;
  token: string | null;
  provider: Provider | null;
  isAuthenticated: boolean;
  setUser: (user: any | null) => void;
  setToken: (token: string | null) => void;
  setProvider: (provider: Provider | null) => void;
  logout: () => void;
}

export const useProviderAuthStore = create<ProviderAuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      provider: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: user !== null }),
      setToken: (token) => set({ token }),
      setProvider: (provider) => set({ provider }),
      logout: () => set({ user: null, token: null, provider: null, isAuthenticated: false }),
    }),
    {
      name: 'provider-auth-storage',
      partialize: (state) => ({ token: state.token, provider: state.provider }),
    }
  )
);

interface UIState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));

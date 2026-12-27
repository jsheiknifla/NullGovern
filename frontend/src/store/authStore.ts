import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  permissions: string[];
  roles: string[];
  login: (user: User, accessToken: string, refreshToken: string, roles?: string[], permissions?: string[]) => void;
  logout: () => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      permissions: [],
      roles: [],
      login: (user, accessToken, refreshToken, roles = [], permissions = []) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true, roles, permissions }),
      logout: () =>
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, permissions: [], roles: [] }),
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      hasPermission: (permission) => get().permissions.includes(permission),
      hasRole: (role) => get().roles.includes(role),
    }),
    { name: 'nullgovern-auth' },
  ),
);

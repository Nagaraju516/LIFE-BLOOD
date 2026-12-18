import React, { createContext, useCallback, useContext, useState } from 'react';
import { apiRequest, clearAuthSession, setAuthSession } from '../services/apiClient';

export interface AuthUser {
  id: number;
  fullName: string;
  maskedPhone: string;
  maskedEmail: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  district?: string;
  city?: string;
  timezone: string;
  roles: string[];
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
  loginSuccess: (accessToken: string, refreshToken: string, user: AuthUser) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const raw = localStorage.getItem('lifeblood_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const loginSuccess = useCallback((accessToken: string, refreshToken: string, u: AuthUser) => {
    setAuthSession(accessToken, refreshToken, u);
    setUser(u);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session even if server unreachable
    } finally {
      clearAuthSession();
      setUser(null);
    }
  }, []);

  const hasRole = useCallback(
    (role: string) => Boolean(user?.roles?.includes(role)),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        hasRole,
        loginSuccess,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

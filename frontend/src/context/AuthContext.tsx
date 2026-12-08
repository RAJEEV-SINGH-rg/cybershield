import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, getAuthToken, setAuthToken, removeAuthToken } from '@/lib/api';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  org_id: string;
  is_active: boolean;
  mfa_enabled?: boolean;
  failed_login_count?: number;
  last_login_at?: string;
  created_at?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, organizationName: string) => Promise<void>;
  quickDemoLogin: () => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(getAuthToken());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkCurrentUser();
  }, []);

  const checkCurrentUser = async () => {
    const existingToken = getAuthToken();
    if (!existingToken) {
      setIsLoading(false);
      return;
    }

    try {
      const userData = await api.auth.me();
      setUser(userData);
      setTokenState(existingToken);
    } catch {
      // Invalid or expired token
      removeAuthToken();
      setUser(null);
      setTokenState(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res: any = await api.auth.login({ email, password });
      setAuthToken(res.access_token);
      setTokenState(res.access_token);
      setUser(res.user);
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
    setIsLoading(false);
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    organizationName: string
  ) => {
    setIsLoading(true);
    try {
      const res: any = await api.auth.register({
        full_name: fullName,
        email,
        password,
        organization_name: organizationName,
      });
      setAuthToken(res.access_token);
      setTokenState(res.access_token);
      setUser(res.user);
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
    setIsLoading(false);
  };

  const quickDemoLogin = async () => {
    // 1-Click login with pre-seeded SOC analyst credential
    await login('analyst@cipherguard.ai', 'Analyst123!@#');
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // continue cleanup even if request fails
    }
    removeAuthToken();
    setUser(null);
    setTokenState(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        quickDemoLogin,
        logout,
        isAuthenticated: Boolean(user && token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

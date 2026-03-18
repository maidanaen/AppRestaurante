'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Client } from '@/types/auth';
import { getStoredAuth, login as loginApi, logout as logoutApi, refreshToken } from '@/services/auth.service';

interface AuthContextType {
  client: Client | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (restaurantSlug: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateClient: (client: Client) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children, restaurantSlug }: { children: ReactNode; restaurantSlug: string }) {
  const [client, setClient] = useState<Client | null>(() => {
    const stored = getStoredAuth();
    if (stored.client && stored.accessToken) {
      return stored.client;
    }
    return null;
  });
  const isLoading = false;

  // Try to refresh token periodically
  useEffect(() => {
    if (!client) return;

    const interval = setInterval(async () => {
      try {
        await refreshToken(restaurantSlug);
      } catch (error) {
        // Token refresh failed, user will need to login again
        console.error('Token refresh failed:', error);
      }
    }, 14 * 60 * 1000); // Refresh every 14 minutes

    return () => clearInterval(interval);
  }, [client, restaurantSlug]);

  const login = async (email: string, password: string) => {
    const response = await loginApi(restaurantSlug, { email, password });
    setClient(response.client);
  };

  const logout = () => {
    logoutApi(restaurantSlug);
    setClient(null);
  };

  const updateClient = (updatedClient: Client) => {
    setClient(updatedClient);
  };

  return (
    <AuthContext.Provider
      value={{
        client,
        isAuthenticated: !!client,
        isLoading,
        login,
        logout,
        updateClient,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

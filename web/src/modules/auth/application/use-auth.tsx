"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import apiClient from '@/shared/lib/api-client';
import { User } from '../domain/auth.types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Verifica sessão ao carregar
  useEffect(() => {
    const checkAuth = () => {
      const savedUser = localStorage.getItem('agentInfo');
      const token = localStorage.getItem('sessionToken');
      
      if (savedUser && token) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await apiClient.post('/api/login', { username, password });
      const { token, user: userData } = response.data;
      
      const userInfo: User = { 
        agentId: userData.agentId, 
        name: userData.name, 
        role: userData.role,
        permissions: userData.permissions || []
      };
      localStorage.setItem('sessionToken', token);
      localStorage.setItem('agentInfo', JSON.stringify(userInfo));
      
      setUser(userInfo);
      router.push('/');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erro ao realizar login');
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}

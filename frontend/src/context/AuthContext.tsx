import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
  gdpr_consent: boolean;
  gdpr_consent_date?: string;
  role: string;  // 'admin' or 'member'
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: () => boolean;
}

interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  gdpr_consent: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }
      // Unblock UI immediately — validate token in the background
      // (avoids waiting on a cold Render backend before first paint)
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setLoading(false);
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      await AsyncStorage.removeItem('auth_token');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { access_token, user: userData } = response.data;
    
    await AsyncStorage.setItem('auth_token', access_token);
    // SECURITY: Clear preview mode on login to prevent data leaks
    await AsyncStorage.removeItem('preview_mode_active');
    await AsyncStorage.removeItem('preview_token');
    await AsyncStorage.removeItem('preview_persons');
    await AsyncStorage.removeItem('preview_links');
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
    setUser(userData);
  };

  const loginWithGoogle = async (idToken: string) => {
    const response = await api.post('/auth/google', { id_token: idToken });
    const { access_token, user: userData } = response.data;
    
    await AsyncStorage.setItem('auth_token', access_token);
    // SECURITY: Clear preview mode on login to prevent data leaks
    await AsyncStorage.removeItem('preview_mode_active');
    await AsyncStorage.removeItem('preview_token');
    await AsyncStorage.removeItem('preview_persons');
    await AsyncStorage.removeItem('preview_links');
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
    setUser(userData);
  };

  const register = async (data: RegisterData) => {
    const response = await api.post('/auth/register', data);
    const { access_token, user: userData } = response.data;
    
    await AsyncStorage.setItem('auth_token', access_token);
    // SECURITY: Clear preview mode on register to prevent data leaks
    await AsyncStorage.removeItem('preview_mode_active');
    await AsyncStorage.removeItem('preview_token');
    await AsyncStorage.removeItem('preview_persons');
    await AsyncStorage.removeItem('preview_links');
    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
    setUser(userData);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('auth_token');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      await logout();
    }
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithGoogle, register, logout, refreshUser, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

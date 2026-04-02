import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { api } from '../../lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  googleLogin: (idToken: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (name: string, password?: string) => Promise<boolean>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('bookstore_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await api.post<{ success: boolean; data: { token: string; user: User } }>(
        '/auth/login',
        { email, password }
      );
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('bookstore_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      return true;
    } catch {
      return false;
    }
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      await api.post('/auth/register', { name, email, password });
      return await login(email, password);
    } catch {
      return false;
    }
  };

  const googleLogin = async (accessToken: string): Promise<boolean> => {
    try {
      const res = await api.post<{ success: boolean; data: { token: string; user: User } }>(
        '/auth/google',
        { accessToken }
      );
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('bookstore_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      return true;
    } catch {
      return false;
    }
  };

  const updateProfile = async (name: string, password?: string): Promise<boolean> => {
    try {
      const body: any = { name };
      if (password) body.password = password;
      const res = await api.patch<{ success: boolean; data: User }>('/auth/profile', body);
      const updated = { ...user!, name: res.data.name };
      localStorage.setItem('bookstore_user', JSON.stringify(updated));
      setUser(updated);
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('bookstore_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, googleLogin, logout, updateProfile, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

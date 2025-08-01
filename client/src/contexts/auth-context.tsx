import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@shared/schema';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: { username: string; email: string; password: string; role: 'student' | 'personal_trainer' }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isStudent: boolean;
  isTrainer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('mfit_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Import here to avoid circular dependency
      const { loginUser } = await import('@/lib/supabase');
      const { user: loggedInUser, error } = await loginUser(email, password);
      
      if (error) {
        setIsLoading(false);
        return { success: false, error };
      }

      setUser(loggedInUser);
      localStorage.setItem('mfit_user', JSON.stringify(loggedInUser));
      setIsLoading(false);
      return { success: true };
    } catch (error) {
      setIsLoading(false);
      return { success: false, error: 'Login failed' };
    }
  };

  const register = async (userData: { username: string; email: string; password: string; role: 'student' | 'personal_trainer' }) => {
    setIsLoading(true);
    try {
      const { registerUser } = await import('@/lib/supabase');
      const { user: newUser, error } = await registerUser(userData);
      
      if (error) {
        setIsLoading(false);
        return { success: false, error };
      }

      setUser(newUser);
      localStorage.setItem('mfit_user', JSON.stringify(newUser));
      setIsLoading(false);
      return { success: true };
    } catch (error) {
      setIsLoading(false);
      return { success: false, error: 'Registration failed' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mfit_user');
  };

  const isStudent = user?.role === 'student';
  const isTrainer = user?.role === 'personal_trainer';

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      login,
      register,
      logout,
      isStudent,
      isTrainer
    }}>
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

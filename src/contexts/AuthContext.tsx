import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { getUsers, getUserById } from '../lib/userStorage';

// Using inline type definition to avoid import issues
interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'participant';
  walletAddress: string;
  balance: number;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('likess_current_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      const fullUserData = getUserById(userData.id);
      if (fullUserData) {
        setUser(fullUserData);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    // Dummy authentication - in real app, this would be an API call
    const users = getUsers();
    const foundUser = users.find(u => u.username === username);
    
    if (foundUser && password === 'password') { // Dummy password
      setUser(foundUser);
      localStorage.setItem('likess_current_user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('likess_current_user');
  };

  const value = {
    user,
    login,
    logout,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

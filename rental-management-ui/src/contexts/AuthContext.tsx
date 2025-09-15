import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '../services/api';

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  fullName: string;
  displayName: string;
  roleDisplayName: string;
  // Tenant-specific information
  tenantId?: number;
  unitId?: number;
  propertyId?: number;
  unitNumber?: string;
  propertyName?: string;
  leaseId?: number;
  leaseStatus?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  register: (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: string;
    phoneNumber?: string;
  }) => Promise<boolean>;
  logout: () => void;
  refreshToken: () => Promise<boolean>;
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

  // Check if user is authenticated on app start
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const accessToken = localStorage.getItem('accessToken');
        const storedRefreshToken = localStorage.getItem('refreshToken');
        const storedUser = localStorage.getItem('user');

        if (accessToken && storedRefreshToken && storedUser) {
          // Verify token is still valid
          try {
            // You could add a token validation endpoint here
            // For now, we'll just check if the token exists
            setUser(JSON.parse(storedUser));
          } catch (error) {
            // Token is invalid, try to refresh
            await refreshToken();
          }
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<boolean> => {
    try {
      const response = await authAPI.login({ email, password, rememberMe });

      if (response.success) {
        console.log('AuthContext: Login successful, storing tokens and user data');
        // Store tokens
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));

        // Update state
        setUser(response.user);
        console.log('AuthContext: User state updated, isAuthenticated should now be true');
        
        // No popup notifications - user will be redirected to dashboard
        
        return true;
      }
      console.log('AuthContext: Login failed:', response.message);
      return false;
    } catch (error: any) {
      console.error('AuthContext: Login error:', error);
      
      // Don't show popup notifications for login errors - let LoginModal handle all error display
      
      return false;
    }
  };

  const register = async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: string;
    phoneNumber?: string;
  }): Promise<boolean> => {
    try {
      const response = await authAPI.register(userData);

      if (response.success) {
        // Store tokens
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));

        // Update state
        setUser(response.user);
        
        // No popup notifications - user will be redirected to dashboard
        
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Registration error:', error);
      
      // Don't show error notifications for registration - let the RegisterModal handle error display
      
      return false;
    }
  };

  const logout = async () => {
    // No popup notifications - just logout silently

    try {
      // Call server-side logout to invalidate refresh token
      await authAPI.logout();
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with client-side logout even if server call fails
    }

    // Clear tokens and user data immediately
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');

    // Update state (this will trigger redirect)
    setUser(null);
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      const storedRefreshToken = localStorage.getItem('refreshToken');
      if (!storedRefreshToken) {
        return false;
      }

      const response = await authAPI.refreshToken(storedRefreshToken);

      if (response.success) {
        // Update tokens
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));

        // Update state
        setUser(response.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Token refresh error:', error);
      logout();
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};


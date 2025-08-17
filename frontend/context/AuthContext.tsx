'use client';

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';

// Define the structure of the user and the decoded token
interface DecodedToken {
  sub: string;
  email: string;
  roles: string[];
  exp?: number; // Token expiration timestamp
}

interface User {
  id: string;
  email: string;
  roles: string[];
}

// Define the shape of the context state
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (accessToken: string) => void;
  logout: () => void;
  isLoading: boolean;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create the AuthProvider component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // On initial load, try to get the token from localStorage
    try {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        const decoded = jwtDecode<DecodedToken>(storedToken);
        
        // Check if the token is expired
        const currentTime = Date.now() / 1000;
        if (decoded.exp && decoded.exp < currentTime) {
          // Token is expired
          localStorage.removeItem('token');
          console.log("Token expired, clearing storage");
        } else {
        setUser({ id: decoded.sub, email: decoded.email, roles: decoded.roles });
        setToken(storedToken);
        }
      }
    } catch (error) {
      // If token is invalid or expired, clear it
      localStorage.removeItem('token');
      console.error("Invalid token found:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (accessToken: string) => {
    try {
      const decoded = jwtDecode<DecodedToken>(accessToken);
      localStorage.setItem('token', accessToken);
      setUser({ id: decoded.sub, email: decoded.email, roles: decoded.roles });
      setToken(accessToken);
      
      // Redirect based on roles from the token
      if (decoded.roles.includes('admin')) {
        router.push('/admin/dashboard');
      } else {
        router.push('/');
      }
    } catch (error) {
      console.error("Failed to decode token on login:", error);
      // Handle login error (e.g., show notification)
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Create a custom hook to use the auth context easily
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
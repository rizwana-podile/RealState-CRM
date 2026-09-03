import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('estateflow_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('estateflow_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('estateflow_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('estateflow_user', JSON.stringify(res.data.user));
          }
        } catch (e) {
          localStorage.removeItem('estateflow_token');
          localStorage.removeItem('estateflow_user');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      setUser(res.data.user);
      setToken(res.data.token);
      localStorage.setItem('estateflow_token', res.data.token);
      localStorage.setItem('estateflow_user', JSON.stringify(res.data.user));
      return res.data;
    }
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (res.data.success) {
      setUser(res.data.user);
      setToken(res.data.token);
      localStorage.setItem('estateflow_token', res.data.token);
      localStorage.setItem('estateflow_user', JSON.stringify(res.data.user));
      return res.data;
    }
  };

  const logout = () => {
    localStorage.removeItem('estateflow_token');
    localStorage.removeItem('estateflow_user');
    setUser(null);
    setToken(null);
    window.location.href = '/login';
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('estateflow_user', JSON.stringify(newUser));
  };

  // Demo account quick login
  const demoAccounts = {
    ADMIN: { email: 'admin@estateflow.com', password: 'Admin@123' },
    MANAGER: { email: 'manager@estateflow.com', password: 'Manager@123' },
    AGENT: { email: 'agent@estateflow.com', password: 'Agent@123' },
    FINANCE: { email: 'finance@estateflow.com', password: 'Finance@123' },
    MARKETING: { email: 'marketing@estateflow.com', password: 'Marketing@123' },
  };

  const loginAsDemo = async (role) => {
    const creds = demoAccounts[role];
    if (creds) {
      return await login(creds.email, creds.password);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        logout,
        updateUser,
        loginAsDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('rentify_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  const persistSession = (sessionUser, token) => {
    localStorage.setItem('rentify_user', JSON.stringify(sessionUser));
    localStorage.setItem('rentify_token', token);
    setUser(sessionUser);
  };

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    persistSession(data.user, data.token);
  };

  const signup = async (email, password) => {
    const data = await api.signup({ email, password });
    persistSession(data.user, data.token);
  };

  const logout = async () => {
    localStorage.removeItem('rentify_user');
    localStorage.removeItem('rentify_token');
    setUser(null);
  };

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(user),
      user,
      login,
      signup,
      logout,
    }),
    [user]
  );

  if (loading) return null;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};

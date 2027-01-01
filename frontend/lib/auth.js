'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem('invoza-token');
    const savedUser = localStorage.getItem('invoza-user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (tokenValue, userData) => {
    const plan = userData && userData.plan !== undefined ? userData.plan : 'free';
    setToken(tokenValue);
    setUser(userData);
    localStorage.setItem('invoza-token', tokenValue);
    localStorage.setItem('invoza-user', JSON.stringify({ ...userData, plan }));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('invoza-token');
    localStorage.removeItem('invoza-user');
  };

  const plan = user?.plan || 'free';
  const fullName = user?.fullName || user?.profile?.fullName || '';

  return (
    <AuthContext.Provider value={{ user, token, login, logout, plan, fullName }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
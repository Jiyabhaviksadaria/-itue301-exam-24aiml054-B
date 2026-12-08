import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../services/api.js';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot-session';

function readSession() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return value?.token && value?.user ? value : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = useCallback(async (credentials) => {
    const result = await apiRequest('/auth/login', {
      method: 'POST', body: JSON.stringify(credentials)
    });
    const nextSession = { token: result.data.token, user: result.data.user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession.user;
  }, []);

  const register = useCallback(async (details) => {
    const result = await apiRequest('/auth/register', {
      method: 'POST', body: JSON.stringify(details)
    });
    const nextSession = { token: result.data.token, user: result.data.user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  const value = useMemo(() => ({
    user: session?.user ?? null,
    token: session?.token ?? null,
    role: session?.user?.role ?? null,
    login,
    register,
    logout
  }), [session, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}

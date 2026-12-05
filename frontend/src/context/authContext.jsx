import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api/authApi.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const refreshSession = useCallback(async () => {
    setStatus((currentStatus) => (
      currentStatus === 'authenticated' ? currentStatus : 'loading'
    ));
    setError('');
    try {
      const result = await authApi.me();
      setUser(result.user);
      setStatus('authenticated');
      return true;
    } catch (requestError) {
      setUser(null);
      if (requestError.status === 401) {
        setStatus('anonymous');
        return false;
      }
      setError('Unable to verify your session. Check your connection and try again.');
      setStatus('error');
      return false;
    }
  }, []);

  useEffect(() => {
    [
      'isAuthenticated',
      'userId',
      'userEmail',
      'userName',
      'loginTime',
      'authToken',
      'token',
      'tokenExpiry',
      'hasAccount'
    ].forEach((key) => localStorage.removeItem(key));
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    if (status !== 'authenticated') return undefined;
    const verifySession = () => refreshSession();
    const timer = setInterval(verifySession, 5 * 60 * 1000);
    window.addEventListener('focus', verifySession);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', verifySession);
    };
  }, [status, refreshSession]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
      setUser(null);
      setError('');
      setStatus('anonymous');
      localStorage.removeItem('userProfile');
    } catch (requestError) {
      if (requestError.status === 401) {
        setUser(null);
        setError('');
        setStatus('anonymous');
        localStorage.removeItem('userProfile');
        return;
      }
      throw requestError;
    }
  }, []);

  const value = useMemo(() => ({
    user,
    status,
    error,
    refreshSession,
    logout
  }), [user, status, error, refreshSession, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

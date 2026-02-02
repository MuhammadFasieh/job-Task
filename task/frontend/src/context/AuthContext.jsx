import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axios from 'axios';

// Very small auth layer around the backend API.
// In an interview you can walk through this file to explain the flow.

const AuthContext = createContext(null);

// Local dev default: backend runs over HTTP unless you explicitly enable mTLS/HTTPS.
// If you enable mTLS, switch this back to https://localhost:5001/api (and ensure certs are trusted).
const API_BASE_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true // send refresh token cookie
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Attach access token to each request if present
  api.interceptors.request.use((config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  });

  const handleAuthResponse = (data) => {
    if (data?.accessToken && data?.user) {
      setAccessToken(data.accessToken);
      setUser(data.user);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    handleAuthResponse(res.data);
  };

  const signup = async (email, password) => {
    const res = await api.post('/auth/signup', { email, password });
    handleAuthResponse(res.data);
  };

  const logout = async () => {
    if (user?.email) {
      await api.post('/auth/logout', { email: user.email });
    }
    setUser(null);
    setAccessToken(null);
  };

  const fetchMe = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      setUser(null);
    }
  }, []);

  // On mount, try to load user from /me (if access token exists and is valid).
  useEffect(() => {
    setLoading(true);
    fetchMe().finally(() => setLoading(false));
  }, [fetchMe]);

  const value = {
    user,
    accessToken,
    loading,
    login,
    signup,
    logout,
    setAuthFromOAuth(accessTokenFromOAuth, email, role) {
      setAccessToken(accessTokenFromOAuth);
      setUser({ email, role });
    },
    isAdmin: user?.role === 'admin',
    isManager: user?.role === 'manager',
    isUser: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}


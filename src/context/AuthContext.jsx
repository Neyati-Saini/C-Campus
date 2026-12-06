import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ccampus_user') || 'null'); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('ccampus_token');
    if (!token) { setSessionReady(true); return; }
    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem('ccampus_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('ccampus_token');
        localStorage.removeItem('ccampus_user');
        setUser(null);
      })
      .finally(() => setSessionReady(true));
  }, []);

  async function post(path, payload) {
    setLoading(true);
    try {
      const { data } = await api.post(path, payload);
      if (data.token) localStorage.setItem('ccampus_token', data.token);
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('ccampus_user', JSON.stringify(data.user));
      }
      return data;
    } finally { setLoading(false); }
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('ccampus_user');
    localStorage.removeItem('ccampus_token');
  }

  async function updateUser(nextUser) {
    const { data } = await api.patch('/auth/me', nextUser);
    setUser(data.user);
    localStorage.setItem('ccampus_user', JSON.stringify(data.user));
    return data.user;
  }

  const value = useMemo(() => ({
    user, isAuthenticated: !!(user && localStorage.getItem('ccampus_token')),
    loading, sessionReady,
    login: payload => post('/auth/login', payload),
    signup: payload => post('/auth/signup', payload),
    verifyCode: (email, code) => post('/auth/verify-code', { email, code }),
    logout, updateUser
  }), [user, loading, sessionReady]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

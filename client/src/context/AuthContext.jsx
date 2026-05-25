import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('parking_token'));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('parking_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  async function login(credentials) {
    const response = await api.post('/auth/login', credentials);
    localStorage.setItem('parking_token', response.data.token);
    localStorage.setItem('parking_user', JSON.stringify(response.data.user));
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  }

  function logout() {
    localStorage.removeItem('parking_token');
    localStorage.removeItem('parking_user');
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isAdmin: user?.role === 'ADMIN',
      login,
      logout,
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

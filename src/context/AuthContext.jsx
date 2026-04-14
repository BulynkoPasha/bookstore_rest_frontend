import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser  = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const response = await api.post('/auth/login', { email: normalizedEmail, password });
    const receivedToken = response.data.token;
    localStorage.setItem('token', receivedToken);  

    // Декодируем JWT — читаем email и роли из payload
    const payload  = JSON.parse(atob(receivedToken.split('.')[1]));
    const userData = {
      email: payload.sub,
      // Spring Security кладёт роли в поле "authorities" или "roles"
      roles: payload.roles || payload.authorities || [],
    };
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(receivedToken);
    setUser(userData);
    return userData;
  };

  const register = async (data) => {
    const normalizedData = {
        ...data,
        email: data.email.trim().toLowerCase(),
      };
      const response = await api.post('/auth/register', normalizedData);
      return response.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const isAdmin = user?.roles?.some(
    (r) => r === 'ROLE_ADMIN' || r?.authority === 'ROLE_ADMIN'
  ) ?? false;

  const isManager = user?.roles?.some(
    (r) => r === 'ROLE_MANAGER' || r?.authority === 'ROLE_MANAGER'
  ) ?? false;

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      login, register, logout,
      isAuthenticated: !!token,
      isAdmin,
      isManager,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
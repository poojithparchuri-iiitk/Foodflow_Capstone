import { createContext, useContext, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const HOME_BY_ROLE = { CUSTOMER: '/customer', RESTAURANT: '/restaurant', DELIVERY: '/delivery', ADMIN: '/admin' };

// sessionStorage keeps each browser tab logged in separately,
// so you can open customer, restaurant and delivery side by side.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user') || 'null'));

  function start(data) {
    sessionStorage.setItem('token', data.token);
    sessionStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  const login = async (email, password, role) => start(await api('/auth/login', { method: 'POST', body: { email, password, role } }));
  const googleLogin = async credential => start(await api('/auth/google', { method: 'POST', body: { credential } }));

  const register = form => api('/auth/register', { method: 'POST', body: form });

  function logout() {
    sessionStorage.clear();
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, googleLogin, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

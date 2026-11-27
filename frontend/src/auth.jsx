import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, tokenStore } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(!!tokenStore.get());

  const logout = useCallback(() => { tokenStore.clear(); setUser(null); }, []);

  useEffect(() => {
    if (!tokenStore.get()) return;
    api('/auth/me').then((d) => setUser(d.user)).catch(logout).finally(() => setBooting(false));
  }, [logout]);

  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const authenticate = async (path, body) => {
    const d = await api(path, { method: 'POST', body });
    tokenStore.set(d.token);
    setUser(d.user);
    return d.user;
  };

  return (
    <AuthContext.Provider value={{ user, booting, logout, login: (b) => authenticate('/auth/login', b), signup: (b) => authenticate('/auth/signup', b) }}>
      {children}
    </AuthContext.Provider>
  );
}

export const homeFor = (role) => ({ admin: '/admin', owner: '/owner', user: '/stores' }[role] || '/login');
export const roleLabel = { admin: 'System Administrator', user: 'Normal User', owner: 'Store Owner' };

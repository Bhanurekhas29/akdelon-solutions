// Keeps the logged in admin (with role and permissions) in one place.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true); // checking session on first load

  // Ask the server if we are already logged in
  useEffect(() => {
    api('admin/me.php')
      .then((res) => setAdmin(res.data.admin))
      .catch(() => setAdmin(null))
      .finally(() => setLoading(false));
  }, []);

  // Any API call that gets "401" means the session ended
  useEffect(() => {
    const onExpired = () => setAdmin(null);
    window.addEventListener('admin-unauthorized', onExpired);
    return () => window.removeEventListener('admin-unauthorized', onExpired);
  }, []);

  const login = async (loginName, password) => {
    const res = await api('admin/login.php', { method: 'POST', body: { login: loginName, password } });
    setAdmin(res.data.admin);
  };

  const logout = async () => {
    await api('admin/logout.php', { method: 'POST' }).catch(() => {});
    setAdmin(null);
  };

  // Reload my details (after my own role or permissions changed)
  const refresh = useCallback(async () => {
    const res = await api('admin/me.php');
    setAdmin(res.data.admin);
  }, []);

  // Can I do this action on this menu?  can('users', 'add')
  const can = useCallback((menu, action = 'view') => !!admin?.permissions?.[menu]?.[action], [admin]);

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, refresh, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

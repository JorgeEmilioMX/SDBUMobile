import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { meRequest } from '../services/authService';
import { setForbiddenHandler, setUnauthorizedHandler } from '../utils/apiFetch';
import { clearSession, getStoredUser, getToken, saveSession } from '../utils/storage';

const AuthContext = createContext(null);

/** Proveedor global de autenticación, sesión segura y rol de usuario para Móvil. */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /** Cierra la sesión actual eliminando el JWT y datos de SecureStore. */
  const logout = useCallback(async () => {
    await clearSession();
    setToken(null);
    setUser(null);
  }, []);

  /** Guarda el nuevo token JWT y usuario autenticado en SecureStore y estado global. */
  const login = useCallback(async (newToken, newUser) => {
    await saveSession(newToken, newUser);
    setToken(newToken);
    setUser(newUser);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
    });

    setForbiddenHandler((message) => {
      Alert.alert('403 — Acceso Restringido', message);
    });

    /** Restaura la sesión desde SecureStore y la valida con GET /api/auth/me. */
    const restoreSession = async () => {
      try {
        const savedToken = await getToken();
        const savedUser = await getStoredUser();

        if (!savedToken) {
          setLoading(false);
          return;
        }

        setToken(savedToken);
        if (savedUser) {
          setUser(savedUser);
        }

        const data = await meRequest();
        if (data?.user) {
          await saveSession(savedToken, data.user);
          setUser(data.user);
        }
      } catch (err) {
        if (err?.status === 401) {
          await clearSession();
          setToken(null);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const value = {
    token,
    user,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.rol === 'ADMIN',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook para acceder al contexto de autenticación desde cualquier pantalla móvil. */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}

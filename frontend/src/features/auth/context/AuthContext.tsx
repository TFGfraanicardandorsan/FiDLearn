import { createContext, useContext, useState, useEffect,type ReactNode } from 'react';
import { authApi, usuariosApi } from '../api/endpointsApi';
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types';
import openDyslexicRegularWoffUrl from 'open-dyslexic/woff/OpenDyslexic-Regular.woff?url';

interface AuthUser {
  username: string;
  role: string;
  easyReadingMode: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  /** Completa una sesión obtenida fuera del formulario (vuelta del SSO). */
  completeLogin: (res: AuthResponse) => void;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  updateEasyReadingMode: (enabled: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyEasyReadingMode = (enabled: boolean) => {
    const root = document.documentElement;
    const styleId = 'open-dyslexic-font-style';
    const existingStyle = document.getElementById(styleId);

    root.classList.toggle('easy-reading-mode', enabled);

    if (enabled) {
      if (!existingStyle) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
          @font-face {
            font-family: 'OpenDyslexicRegular';
            src: url('${openDyslexicRegularWoffUrl}') format('woff');
            font-display: swap;
          }
        `;
        document.head.appendChild(style);
      }
      return;
    }

    if (existingStyle) {
      existingStyle.remove();
    }
  };

  // Restore session from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      const parsedUser = JSON.parse(savedUser) as Partial<AuthUser>;
      const restoredUser: AuthUser = {
        username: parsedUser.username || '',
        role: parsedUser.role || 'ROLE_ESTUDIANTE',
        easyReadingMode: parsedUser.easyReadingMode ?? false,
      };
      setUser(restoredUser);
      applyEasyReadingMode(restoredUser.easyReadingMode);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!token) return;

    let active = true;

    const syncCurrentUser = async () => {
      try {
        const response = await usuariosApi.me();
        if (!active) return;

        const syncedUser: AuthUser = {
          username: response.data.username,
          role: response.data.role,
          easyReadingMode: response.data.easyReadingMode ?? false,
        };

        setUser(syncedUser);
        localStorage.setItem('user', JSON.stringify(syncedUser));
        applyEasyReadingMode(syncedUser.easyReadingMode);
      } catch (error) {
        if (!active) return;
      }
    };

    void syncCurrentUser();

    return () => {
      active = false;
    };
  }, [token]);

  const handleAuthResponse = (res: AuthResponse) => {
    const authUser: AuthUser = { username: res.username, role: res.role, easyReadingMode: res.easyReadingMode ?? false };
    setToken(res.token);
    setUser(authUser);
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(authUser));
    applyEasyReadingMode(authUser.easyReadingMode);
  };

  const login = async (data: LoginRequest) => {
    const response = await authApi.login(data);
    handleAuthResponse(response.data);
  };

  const register = async (data: RegisterRequest) => {
    const response = await authApi.register(data);
    handleAuthResponse(response.data);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    applyEasyReadingMode(false);
  };

  const updateEasyReadingMode = async (enabled: boolean) => {
    const response = await usuariosApi.updatePreferences({ easyReadingMode: enabled });
    const updatedUser: AuthUser = {
      username: response.data.username,
      role: response.data.role,
      easyReadingMode: response.data.easyReadingMode ?? false,
    };

    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    applyEasyReadingMode(updatedUser.easyReadingMode);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        completeLogin: handleAuthResponse,
        register,
        logout,
        updateEasyReadingMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

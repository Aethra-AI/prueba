import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiClient, User, LoginRequest, LoginResponse } from '@/lib/api-client';

// 🔐 MÓDULO F1: Tipos ampliados para permisos
export type UserRole = 'Administrador' | 'Supervisor' | 'Reclutador';

export interface Permission {
  create: boolean;
  read: boolean;
  write: boolean;
  full: boolean;
}

export interface UserWithPermissions extends User {
  role?: UserRole; // Alias para compatibilidad
  permissions?: { // Alias para compatibilidad
    [key: string]: Permission;
  };
  team_members?: number[]; // IDs de miembros del equipo (si es supervisor)
}

interface AuthContextType {
  user: UserWithPermissions | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  validateTokenSilently: () => Promise<boolean>;
  // 🔐 MÓDULO F1: Nuevas funciones de permisos
  hasPermission: (resource: string, action: 'create' | 'read' | 'write' | 'full') => boolean;
  isAdmin: () => boolean;
  isSupervisor: () => boolean;
  isRecruiter: () => boolean;
  canManageTeams: () => boolean;
  // 🔐 Fase 4: Permisos por pestaña (tabs)
  hasTabAccess: (tab: string) => boolean;
  scopeFor: (tab: string) => 'own' | 'team' | 'all' | 'none';
  canTab: (tab: string, action: string) => boolean;
  uiFlags: (tab: string) => Record<string, any>;
  redactions: (tab: string) => string[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // 🔒 Verificar periódicamente que el token sigue presente
  useEffect(() => {
    const verifyTokenPersistence = () => {
      const storedToken = sessionStorage.getItem('auth_token');
      if (storedToken && storedToken !== token) {
        console.log('🔄 Sincronizando token desde sessionStorage');
        setToken(storedToken);
        apiClient.setToken(storedToken);
      } else if (!storedToken && token) {
        console.log('⚠️ Token removido de sessionStorage, limpiando estado');
        setToken(null);
        setUser(null);
      }
    };

    // Verificar cada 2 segundos
    const interval = setInterval(verifyTokenPersistence, 2000);
    return () => clearInterval(interval);
  }, [token]);

  // Verificar si hay un token almacenado al cargar la aplicación
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = sessionStorage.getItem('auth_token');
      if (storedToken) {
        console.log('🔑 Token encontrado en sessionStorage, inicializando sesión...');
        setToken(storedToken);
        apiClient.setToken(storedToken);

        // Validar el token
        try {
          const response = await apiClient.getCurrentUser();
          setUser(response);
          console.log('✅ Token válido, usuario autenticado');
        } catch (error) {
          console.log('⚠️ Token inválido o vencido, cerrando sesión');
          const errorStatus = (error as any)?.status;
          if (errorStatus === 401 || errorStatus === 403) {
            // Token vencido, cerrar sesión automáticamente
            await logout();
          }
        }
      } else {
        console.log('❌ No hay token en sessionStorage');
      }

      setIsInitialized(true);
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  // Listener global para cerrar sesión cuando se detecte token vencido
  useEffect(() => {
    const handleTokenExpired = () => {
      console.log('🔴 Evento de token vencido recibido, cerrando sesión...');
      logout();
    };

    window.addEventListener('auth:token-expired', handleTokenExpired);

    return () => {
      window.removeEventListener('auth:token-expired', handleTokenExpired);
    };
  }, []);

  // Función de refresh con retry para errores temporales
  const refreshUserWithRetry = async (retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await apiClient.getCurrentUser();
        setUser(response);
        setIsLoading(false);
        return; // Éxito, salir del retry
      } catch (error) {
        console.log(`Intento ${i + 1} de ${retries} falló:`, error);

        const errorStatus = (error as any)?.status;
        if (errorStatus === 401 || errorStatus === 403) {
          console.log('Token inválido, cerrando sesión');
          logout();
          return;
        }

        if (i === retries - 1) {
          // Último intento falló, mantener sesión pero no autenticado
          console.log('Todos los intentos fallaron, manteniendo sesión');
          setIsLoading(false);
        } else {
          // Esperar antes del siguiente intento
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    }
  };

  const refreshUser = async () => {
    // 🔒 CRÍTICO: No cambiar isLoading durante refresh para evitar flickering
    const currentToken = sessionStorage.getItem('auth_token');
    if (!currentToken) {
      console.log('⚠️ No hay token, no se puede refrescar usuario');
      return;
    }

    try {
      console.log('🔄 Refrescando usuario desde servidor...');
      const response = await apiClient.getCurrentUser();

      // Actualizar el usuario de forma atómica
      setUser(response);
      console.log('✅ Usuario refrescado correctamente', {
        nombre: response?.nombre,
        rol: response?.rol,
        id: response?.id
      });
    } catch (error) {
      console.error('Error al obtener datos del usuario:', error);

      // Cerrar sesión si es un error de autenticación
      const errorStatus = (error as any)?.status;
      if (errorStatus === 401 || errorStatus === 403) {
        console.log('🔴 Token inválido (401/403), cerrando sesión automáticamente');
        await logout();
      } else {
        console.log('🟡 Error temporal, manteniendo sesión y usuario actual');
        // No limpiar el usuario en errores temporales - mantener el usuario actual
      }
    }
  };

  const login = async (credentials: LoginRequest) => {
    try {
      setIsLoading(true);
      const response: LoginResponse = await apiClient.login(credentials);
      setToken(response.token);
      setUser(response.user);
      // Guardar token en sessionStorage (se borra al cerrar navegador/pestaña)
      apiClient.setToken(response.token);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await apiClient.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      // Limpiar estado de autenticación
      setUser(null);
      setToken(null);
      apiClient.setToken(null);

      // Limpiar historial del chatbot
      try {
        sessionStorage.removeItem('chatbot_messages');
        localStorage.removeItem('chatbot_messages');
        console.log('🧹 Historial del chatbot limpiado');
      } catch (error) {
        console.error('Error limpiando chatbot:', error);
      }

      setIsLoading(false);
    }
  };

  // Función para validar token de manera silenciosa sin hacer logout
  const validateTokenSilently = async (): Promise<boolean> => {
    if (!token) return false;

    try {
      const response = await apiClient.getCurrentUser();
      setUser(response);
      return true;
    } catch (error) {
      const errorStatus = (error as any)?.status;
      if (errorStatus === 401 || errorStatus === 403) {
        console.log('🔴 Token inválido detectado silenciosamente');
        return false;
      }
      // Para otros errores, asumir que el token es válido
      return true;
    }
  };

  // 🔐 MÓDULO F1: Funciones de permisos
  const hasPermission = (resource: string, action: 'create' | 'read' | 'write' | 'full'): boolean => {
    if (!user) return false;

    // Soportar tanto 'permissions' como 'permisos'
    const permissions = (user as any).permissions || user.permisos;
    if (!permissions) return false;

    const permission = permissions[resource];
    if (!permission) return false;
    return permission[action] || false;
  };

  const isAdmin = (): boolean => {
    if (!user) {
      const token = sessionStorage.getItem('auth_token');
      if (token) {
        console.log('🔐 isAdmin check: Token existe pero usuario no cargado aún');
      } else {
        console.log('🔐 isAdmin check: No user found y no hay token');
      }
      return false;
    }
    const role = (user as any)?.role || user?.rol;
    const isAdminRole = role === 'Administrador' || role === 'admin' || role === 'Admin';
    // Solo loggear en modo debug
    if (process.env.NODE_ENV === 'development') {
      console.log('🔐 isAdmin check:', {
        role,
        isAdminRole,
        userName: user?.nombre
      });
    }
    return isAdminRole;
  };

  const isSupervisor = (): boolean => {
    const role = (user as any)?.role || user?.rol;
    return role === 'Supervisor' || role === 'supervisor';
  };

  const isRecruiter = (): boolean => {
    const role = (user as any)?.role || user?.rol;
    return role === 'Reclutador' || role === 'reclutador' || role === 'Recruiter';
  };

  const getRole = (): string => {
    return (user as any)?.role || user?.rol || 'Reclutador';
  };

  const canManageTeams = (): boolean => {
    return isAdmin() || isSupervisor();
  };

  // ==============================
  // Fase 4: Helpers de pestañas
  // ==============================
  const effectivePerms = () => {
    // Backend puede enviar como user.permisos (español) o user.permissions (inglés)
    const p = (user as any)?.permisos || (user as any)?.permissions;
    return p && typeof p === 'object' ? p : {};
  };

  const hasTabAccess = (tab: string): boolean => {
    if (isAdmin()) return true;
    const perms = effectivePerms();
    const cfg = perms[tab];
    return !!(cfg && cfg.access === true);
  };

  const scopeFor = (tab: string): 'own' | 'team' | 'all' | 'none' => {
    if (isAdmin()) return 'all';
    const perms = effectivePerms();
    const cfg = perms[tab];
    return (cfg && (cfg.scope as any)) || 'none';
  };

  const canTab = (tab: string, action: string): boolean => {
    if (isAdmin()) return true;
    const perms = effectivePerms();
    const cfg = perms[tab];
    if (!cfg) return false;
    const actions = (cfg.actions || {}) as Record<string, boolean>;
    return !!actions[action];
  };

  const uiFlags = (tab: string): Record<string, any> => {
    const perms = effectivePerms();
    const cfg = perms[tab];
    return (cfg && typeof cfg.ui === 'object') ? cfg.ui : {};
  };

  const redactions = (tab: string): string[] => {
    const perms = effectivePerms();
    const cfg = perms[tab];
    const list = (cfg && Array.isArray(cfg.redact_fields)) ? cfg.redact_fields : [];
    return list as string[];
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    // 🔒 CRÍTICO: Requiere token, usuario cargado Y inicialización completa
    // Esto previene el race condition donde el token existe pero el usuario aún no se ha cargado
    isAuthenticated: !!token && !!user && isInitialized,
    login,
    logout,
    refreshUser,
    validateTokenSilently,
    // 🔐 MÓDULO F1: Funciones de permisos
    hasPermission,
    isAdmin,
    isSupervisor,
    isRecruiter,
    canManageTeams,
    hasTabAccess,
    scopeFor,
    canTab,
    uiFlags,
    redactions,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}

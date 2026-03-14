import { getApiUrl } from './environment';

// Re-exportar getApiUrl para que otros archivos puedan usarlo
export { getApiUrl };

// Configuración de la API
export const API_CONFIG = {
  baseURL: getApiUrl(),
  timeout: 10000,
  endpoints: {
    auth: {
      login: '/api/auth/login',
      logout: '/api/auth/logout',
      me: '/api/users/me'
    },
    candidates: {
      list: '/api/candidates',
      search: '/api/candidates/search',
      profile: (id: string) => `/api/candidate/profile/${id}`,
      score: (id: string) => `/api/candidate/${id}/score`,
      interactions: (id: string) => `/api/candidate/${id}/interactions`
    },
    dashboard: {
      data: '/api/dashboard',
      metrics: '/api/dashboard/metrics',
      activity: '/api/dashboard/activity_chart'
    },
    vacancies: {
      list: '/api/vacancies',
      active: '/api/vacancies/active',
      status: (id: string) => `/api/vacancies/${id}/status`,
      pipeline: (id: string) => `/api/vacancies/${id}/pipeline`
    },
    applications: {
      list: '/api/applications',
      status: (id: string) => `/api/applications/${id}/status`,
      comments: (id: string) => `/api/applications/${id}/comments`,
      delete: (id: string) => `/api/applications/${id}`
    },
    interviews: {
      list: '/api/interviews',
      create: '/api/interviews'
    },
    reports: {
      kpi: '/api/reports/kpi',
      general: '/api/reports'
    },
    users: {
      list: '/api/users',
      profile: (id: string) => `/api/users/${id}`,
      create: '/api/users',
      update: (id: string) => `/api/users/${id}`,
      delete: (id: string) => `/api/users/${id}`,
      assignments: (id: string) => `/api/users/${id}/assignments`,
      activity: (id: string) => `/api/users/${id}/activity`
    },
    roles: {
      list: '/api/roles',
      create: '/api/roles',
      permissions: (id: string) => `/api/roles/${id}/permissions`
    },
    permissions: {
      list: '/api/permissions'
    },
    tags: {
      list: '/api/tags',
      candidate: (id: string) => `/api/candidate/${id}/tags`
    },
    notifications: {
      list: '/api/notifications'
    },
    clients: {
      list: '/api/clients'
    },
    hired: {
      list: '/api/hired'
    },
    whatsapp: {
      mode: '/api/whatsapp/mode',
      config: '/api/whatsapp/config',
      configTest: '/api/whatsapp/config/test',
      web: {
        initSession: '/api/whatsapp/web/init-session',
        sessionStatus: '/api/whatsapp/web/session-status',
        chats: '/api/whatsapp/web/chats',
        closeSession: '/api/whatsapp/web/close-session'
      },
      conversations: '/api/whatsapp/conversations',
      sendMessage: '/api/whatsapp/send-message',
      webhook: '/api/whatsapp/webhook'
    }
  }
};

// Tipos para el estado de la aplicación
export type Environment = 'development' | 'production';

export const getEnvironment = (): Environment => {
  return import.meta.env.MODE === 'production' ? 'production' : 'development';
};

export const isDevelopment = () => getEnvironment() === 'development';
export const isProduction = () => getEnvironment() === 'production';

// WhatsApp Config Client - versión simplificada para debug
import { API_CONFIG, getApiUrl } from '@/config/api';

export interface WhatsAppConfigResponse<T = any> {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
  config?: T;
  mode?: string;
  description?: string;
}

export interface WhatsAppMode {
  mode: 'web_js' | 'business_api';
  description: string;
}

export interface WhatsAppConfig {
  mode: string;
  api_token?: string;
  phone_number_id?: string;
  business_account_id?: string;
  webhook_verify_token?: string;
  status?: string;
}

class WhatsAppConfigClient {
  private baseURL: string;

  constructor() {
    // Usar la URL configurada en environment.ts
    this.baseURL = getApiUrl();
    console.log('WhatsAppConfigClient (simple) initialized with baseURL:', this.baseURL);
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<WhatsAppConfigResponse<T>> {
    if (!endpoint) {
      throw new Error('Endpoint is required');
    }

    const url = `${this.baseURL}${endpoint}`;
    const token = sessionStorage.getItem('auth_token');

    console.log('Making WhatsApp Config API request to:', url);

    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      if (!response.headers.get('content-type')?.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response:', text);
        throw new Error(`HTTP ${response.status}: Expected JSON but got ${response.headers.get('content-type')}`);
      }

      const data = await response.json();

      if (!response.ok) {
        // Si es 400 y el mensaje es sobre no haber sesión activa, no es un error crítico
        if (response.status === 400 && data.message && data.message.includes('No hay sesión activa')) {
          return {
            status: 'disconnected',
            message: data.message
          };
        }
        throw new Error(data.message || data.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      console.error('WhatsApp Config API Request Error:', error);
      throw error;
    }
  }

  // Métodos para configuración de WhatsApp
  async getMode(): Promise<WhatsAppConfigResponse<WhatsAppMode>> {
    return this.request<WhatsAppMode>('/api/whatsapp/mode');
  }

  async getConfig(): Promise<WhatsAppConfigResponse<WhatsAppConfig>> {
    return this.request<WhatsAppConfig>('/api/whatsapp/config');
  }

  async saveConfig(config: Partial<WhatsAppConfig>): Promise<WhatsAppConfigResponse<WhatsAppConfig>> {
    return this.request<WhatsAppConfig>('/api/whatsapp/config', {
      method: 'POST',
      body: JSON.stringify(config)
    });
  }

  async testConfig(config: Partial<WhatsAppConfig>): Promise<WhatsAppConfigResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/whatsapp/config/test', {
      method: 'POST',
      body: JSON.stringify(config)
    });
  }

  // Métodos para sesiones de WhatsApp Web
  async initWebSession(userId: number = 1): Promise<WhatsAppConfigResponse<{ session_id: string; message: string }>> {
    return this.request<{ session_id: string; message: string }>('/api/whatsapp/web/init-session', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId })
    });
  }

  async getWebSessionStatus(): Promise<WhatsAppConfigResponse<{ status: string; message: string }>> {
    return this.request<{ status: string; message: string }>('/api/whatsapp/web/session-status');
  }

  async getWebChats(): Promise<WhatsAppConfigResponse<{ chats: any[] }>> {
    return this.request<{ chats: any[] }>('/api/whatsapp/web/chats');
  }

  async closeWebSession(): Promise<WhatsAppConfigResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/whatsapp/web/close-session', {
      method: 'DELETE'
    });
  }
}

// Instancia singleton del cliente de configuración de WhatsApp
export const whatsappConfigClientSimple = new WhatsAppConfigClient();

// Hook personalizado para usar el cliente de configuración de WhatsApp en componentes React
export const useWhatsAppConfigClientSimple = () => whatsappConfigClientSimple;

// WhatsApp Config Client - para configuración y gestión del backend Flask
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
    // El backend de configuración (Flask) corre en puerto 5000
    this.baseURL = getApiUrl();
    console.log('WhatsAppConfigClient initialized with baseURL:', this.baseURL);
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<WhatsAppConfigResponse<T>> {
    if (!endpoint) {
      throw new Error('Endpoint is required');
    }
    
    if (!this.baseURL || this.baseURL === 'undefined') {
      throw new Error('WhatsApp Config API base URL is not configured');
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
    return this.request<WhatsAppMode>(API_CONFIG.endpoints.whatsapp.mode);
  }

  async getConfig(): Promise<WhatsAppConfigResponse<WhatsAppConfig>> {
    return this.request<WhatsAppConfig>(API_CONFIG.endpoints.whatsapp.config);
  }

  async saveConfig(config: Partial<WhatsAppConfig>): Promise<WhatsAppConfigResponse<WhatsAppConfig>> {
    return this.request<WhatsAppConfig>(API_CONFIG.endpoints.whatsapp.config, {
      method: 'POST',
      body: JSON.stringify(config)
    });
  }

  async testConfig(config: Partial<WhatsAppConfig>): Promise<WhatsAppConfigResponse<{ message: string }>> {
    return this.request<{ message: string }>(API_CONFIG.endpoints.whatsapp.configTest, {
      method: 'POST',
      body: JSON.stringify(config)
    });
  }

  // Métodos para sesiones de WhatsApp Web
  async initWebSession(userId: number = 1): Promise<WhatsAppConfigResponse<{ session_id: string; message: string }>> {
    return this.request<{ session_id: string; message: string }>(API_CONFIG.endpoints.whatsapp.web.initSession, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId })
    });
  }

  async getWebSessionStatus(): Promise<WhatsAppConfigResponse<{ status: string; message: string }>> {
    return this.request<{ status: string; message: string }>(API_CONFIG.endpoints.whatsapp.web.sessionStatus);
  }

  async getWebChats(): Promise<WhatsAppConfigResponse<{ chats: any[] }>> {
    return this.request<{ chats: any[] }>(API_CONFIG.endpoints.whatsapp.web.chats);
  }

  async closeWebSession(): Promise<WhatsAppConfigResponse<{ message: string }>> {
    return this.request<{ message: string }>(API_CONFIG.endpoints.whatsapp.web.closeSession, {
      method: 'DELETE'
    });
  }

  // Método para enviar mensajes
  async sendMessage(to: string, message: string, type: string = 'text'): Promise<WhatsAppConfigResponse<{ message: string }>> {
    return this.request<{ message: string }>(API_CONFIG.endpoints.whatsapp.sendMessage, {
      method: 'POST',
      body: JSON.stringify({ to, message, type })
    });
  }

  // Método para obtener conversaciones
  async getConversations(): Promise<WhatsAppConfigResponse<{ conversations: any[] }>> {
    return this.request<{ conversations: any[] }>(API_CONFIG.endpoints.whatsapp.conversations);
  }
}

// Instancia singleton del cliente de configuración de WhatsApp
export const whatsappConfigClient = new WhatsAppConfigClient();

// Hook personalizado para usar el cliente de configuración de WhatsApp en componentes React
export const useWhatsAppConfigClient = () => whatsappConfigClient;

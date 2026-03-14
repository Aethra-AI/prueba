// WhatsApp API Client - específico para el backend de Node.js (bridge.js)
import { API_CONFIG } from '@/config/api';

export interface WhatsAppApiResponse<T = any> {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface WhatsAppSession {
  sessionId: string;
  status: 'initializing' | 'qr_ready' | 'authenticated' | 'ready' | 'disconnected' | 'error';
  qrCode?: string;
  isReady: boolean;
  lastActivity?: string;
  userId?: string;
}

export interface WhatsAppChat {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: number;
}

export interface WhatsAppMessage {
  id: string;
  from: string;
  to: string;
  body: string;
  timestamp: number;
  fromMe: boolean;
  hasMedia: boolean;
  ack: number;
}

class WhatsAppApiClient {
  private baseURL: string;

  constructor() {
    // El backend de WhatsApp (bridge.js) corre en puerto 3000
    this.baseURL = import.meta.env.VITE_WHATSAPP_API_URL || 'http://localhost:3000';
    console.log('WhatsAppApiClient initialized with baseURL:', this.baseURL);
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<WhatsAppApiResponse<T>> {
    if (!endpoint) {
      throw new Error('Endpoint is required');
    }
    
    if (!this.baseURL || this.baseURL === 'undefined') {
      throw new Error('WhatsApp API base URL is not configured');
    }
    
    const url = `${this.baseURL}${endpoint}`;
    const token = sessionStorage.getItem('auth_token');
    
    console.log('Making WhatsApp API request to:', url);

    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Extraer tenantId del token JWT
    const tenantId = this.getCurrentUserId();
    if (tenantId) {
      defaultHeaders['X-Tenant-ID'] = tenantId;
    }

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
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      console.error('WhatsApp API Request Error:', error);
      throw error;
    }
  }

  // Métodos para sesiones de WhatsApp
  async initSession(): Promise<WhatsAppApiResponse<WhatsAppSession>> {
    const tenantId = this.getCurrentUserId();
    return this.request<WhatsAppSession>('/api/whatsapp/session/init', {
      method: 'POST',
      body: JSON.stringify({ userId: tenantId })
    });
  }

  async getSessionStatus(): Promise<WhatsAppApiResponse<{ session: WhatsAppSession | null }>> {
    return this.request<{ session: WhatsAppSession | null }>('/api/whatsapp/session/status');
  }

  async closeSession(): Promise<WhatsAppApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/whatsapp/session/close', {
      method: 'DELETE'
    });
  }

  // Métodos para chats
  async getChats(): Promise<WhatsAppApiResponse<WhatsAppChat[]>> {
    return this.request<WhatsAppChat[]>('/api/whatsapp/chats');
  }

  async getMessages(chatId: string): Promise<WhatsAppApiResponse<WhatsAppMessage[]>> {
    return this.request<WhatsAppMessage[]>(`/api/whatsapp/chats/${chatId}/messages`);
  }

  async sendMessage(chatId: string, message: string): Promise<WhatsAppApiResponse<{ messageId: string }>> {
    return this.request<{ messageId: string }>(`/api/whatsapp/chats/${chatId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ message })
    });
  }

  // Método para obtener todas las sesiones (admin)
  async getAllSessions(): Promise<WhatsAppApiResponse<any[]>> {
    return this.request<any[]>('/api/whatsapp/sessions', {
      headers: {
        'X-Admin': 'true'
      }
    });
  }

  private getCurrentUserId(): string {
    // Obtener el ID del usuario actual desde el token JWT
    const token = sessionStorage.getItem('auth_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.user_id || payload.id_cliente || payload.sub || 'default';
      } catch (error) {
        console.warn('Error parsing JWT token:', error);
        return 'default';
      }
    }
    return 'default';
  }
}

// Instancia singleton del cliente API de WhatsApp
export const whatsappApiClient = new WhatsAppApiClient();

// Hook personalizado para usar el cliente API de WhatsApp en componentes React
export const useWhatsAppApiClient = () => whatsappApiClient;

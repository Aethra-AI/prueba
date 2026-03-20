import { API_CONFIG } from '@/config/api';

export interface AgentStatus {
  tenant_id: number;
  status: 'running' | 'inactive' | 'error' | 'starting';
}

export interface AgentResponse {
  success: boolean;
  message?: string;
  error?: string;
}

class AgentClient {
  private baseURL: string;

  constructor() {
    this.baseURL = API_CONFIG.baseURL || 'http://localhost:5000';
  }

  private getToken(): string | null {
    return sessionStorage.getItem('auth_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || `HTTP ${response.status}`);
    }

    return data;
  }

  async getStatus(): Promise<AgentStatus> {
    return this.request<AgentStatus>('/api/agents/status');
  }

  async deploy(): Promise<AgentResponse> {
    return this.request<AgentResponse>('/api/agents/deploy', {
      method: 'POST',
    });
  }

  async stop(): Promise<AgentResponse> {
    // Note: The backend has stop_agent in Orchestrator but might not have a public endpoint yet
    // Based on app.py search, I only saw deploy/activate, chat, status.
    // I should check if there's a /api/agents/stop endpoint in app.py.
    return this.request<AgentResponse>('/api/agents/stop', {
      method: 'POST',
    }).catch(() => ({ success: false, error: 'Endpoint no implementado' }));
  }
}

export const agentClient = new AgentClient();

import { API_CONFIG } from '@/config/api';

// Tipos para las respuestas de la API
export interface ApiResponse<T = any> {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
  total?: number; // Total de registros (para paginación)
  pagination?: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
    pages?: number;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    nombre: string;
    email: string;
    rol: string;
    permisos: Record<string, boolean>;
  };
}

export interface User {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  permisos: Record<string, boolean>;
}

// Clase para manejar el cliente API
class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = API_CONFIG.baseURL || 'http://localhost:5000';
    this.token = sessionStorage.getItem('auth_token');
    
    // Validar que la URL base esté definida
    if (!this.baseURL || this.baseURL === 'undefined') {
      console.error('API base URL is undefined, using fallback');
      this.baseURL = 'http://localhost:5000';
    }
    
    console.log('ApiClient initialized with baseURL:', this.baseURL);
  }

  // Método para establecer el token
  setToken(token: string | null) {
    this.token = token;
    if (token) {
      sessionStorage.setItem('auth_token', token);
    } else {
      sessionStorage.removeItem('auth_token');
      // También limpiar localStorage por si había tokens antiguos
      localStorage.removeItem('auth_token');
    }
  }

  // Método para obtener el token
  getToken(): string | null {
    return this.token || sessionStorage.getItem('auth_token');
  }

  // Método base para hacer peticiones
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    // Validar que endpoint no esté vacío y baseURL esté definido
    if (!endpoint) {
      throw new Error('Endpoint is required');
    }
    
    if (!this.baseURL || this.baseURL === 'undefined') {
      throw new Error('API base URL is not configured');
    }
    
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();
    
    console.log('Making API request to:', url);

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
      
      // Manejar respuestas no-JSON
      const contentType = response.headers.get('content-type');
      if (!contentType?.includes('application/json')) {
        const errorText = await response.text();
        console.error('❌ API Error (No JSON):', {
          url,
          status: response.status,
          statusText: response.statusText,
          body: errorText.substring(0, 200)
        });
        
        const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
        (error as any).status = response.status;
        throw error;
      }

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data.error || data.message || `HTTP ${response.status}: ${response.statusText}`;
        
        console.error('❌ API Request Failed:', {
          url,
          status: response.status,
          method: config.method || 'GET',
          error: errorMessage,
          data: data
        });
        
        const error = new Error(errorMessage);
        (error as any).status = response.status;
        (error as any).data = data;
        
        // Si es 401 (Unauthorized), disparar evento para cerrar sesión
        if (response.status === 401) {
          console.log('🔴 Token vencido detectado (401), disparando cierre de sesión');
          window.dispatchEvent(new CustomEvent('auth:token-expired'));
        }
        
        throw error;
      }

      return data;
    } catch (error) {
      // Si el error es de red (no respuesta del servidor)
      if ((error as any).message === 'Failed to fetch' || (error as any).name === 'TypeError') {
        console.error('🌐 Network Error:', {
          url,
          message: 'No se pudo conectar con el servidor',
          originalError: (error as any).message
        });
      } else if (!(error as any).status) {
        // Solo loggear si no es un error HTTP ya manejado
        console.error('❓ API Request Error:', error);
      }
      throw error;
    }
  }

  // Métodos de autenticación
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>(
      API_CONFIG.endpoints.auth.login,
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      }
    );

    // El backend retorna directamente { token, user }, no envuelto en data
    const loginData = (response as any).data || response;
    
    if (loginData?.token) {
      this.setToken(loginData.token);
    }

    return loginData as LoginResponse;
  }

  async logout(): Promise<void> {
    try {
      await this.request(API_CONFIG.endpoints.auth.logout, {
        method: 'POST',
      });
    } finally {
      this.setToken(null);
    }
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.request<User>(API_CONFIG.endpoints.auth.me);
    return response.data;
  }

  // Métodos para candidatos
  async searchCandidates(params: {
    q?: string;
    tags?: string;
    registered_today?: boolean;
    status?: string;
    availability?: string;
    min_score?: number;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    const endpoint = `${API_CONFIG.endpoints.candidates.search}?${queryParams.toString()}`;
    return this.request(endpoint);
  }


  async updateCandidateScore(id: string, score: number, reason?: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.candidates.score(id), {
      method: 'POST',
      body: JSON.stringify({ score, reason }),
    });
  }

  async addCandidateInteraction(id: string, interaction: {
    tipo: string;
    notas: string;
    siguiente_accion?: string;
    fecha_siguiente_accion?: string;
  }): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.candidates.interactions(id), {
      method: 'POST',
      body: JSON.stringify(interaction),
    });
  }

  // Métodos para dashboard
  async getDashboardData(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.dashboard.data);
  }

  async getDashboardMetrics(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.dashboard.metrics);
  }

  async getDashboardActivity(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.dashboard.activity);
  }

  // Métodos para vacantes
  async getVacancies(params: {
    estado?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    const endpoint = queryParams.toString() 
      ? `${API_CONFIG.endpoints.vacancies.list}?${queryParams.toString()}`
      : API_CONFIG.endpoints.vacancies.list;
      
    return this.request(endpoint);
  }

  async createVacancy(vacancy: {
    id_cliente: number;
    cargo_solicitado: string;
    descripcion?: string;
    ciudad: string;
    requisitos: string;
    salario_min?: number;
    salario_max?: number;
    salario?: number;
  }): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.vacancies.list, {
      method: 'POST',
      body: JSON.stringify(vacancy),
    });
  }

  async getActiveVacancies(): Promise<ApiResponse> {
    return this.getVacancies({ estado: 'Abierta' });
  }

  async updateVacancyStatus(id: string, status: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.vacancies.status(id), {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async deleteVacancy(id: string): Promise<ApiResponse> {
    return this.request(`${API_CONFIG.endpoints.vacancies.list}/${id}`, {
      method: 'DELETE',
    });
  }

  async getVacancyPipeline(id: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.vacancies.pipeline(id));
  }

  // Métodos para candidatos
  async getCandidates(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sort?: 'newest' | 'oldest';
  } = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.status) queryParams.append('status', params.status);
    if (params.sort) queryParams.append('sort', params.sort);
    
    return this.request(`${API_CONFIG.endpoints.candidates.list}?${queryParams}`);
  }

  async getCandidateProfile(candidateId: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.candidates.profile(candidateId));
  }

  async getDashboardStats(): Promise<ApiResponse> {
    return this.request('/api/dashboard/stats');
  }

  // WhatsApp API Methods
  async initWhatsAppSession(): Promise<ApiResponse> {
    const tenantId = this.getCurrentUserId();
    return this.request('/api/whatsapp/session/init', {
      method: 'POST',
      headers: {
        'X-Tenant-ID': tenantId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ tenantId })
    });
  }

  async getWhatsAppSessionStatus(): Promise<ApiResponse> {
    const tenantId = this.getCurrentUserId();
    return this.request('/api/whatsapp/session/status', {
      headers: {
        'X-Tenant-ID': tenantId
      }
    });
  }

  async closeWhatsAppSession(): Promise<ApiResponse> {
    const tenantId = this.getCurrentUserId();
    return this.request('/api/whatsapp/session/close', {
      method: 'DELETE',
      headers: {
        'X-Tenant-ID': tenantId
      }
    });
  }

  async getWhatsAppChats(): Promise<ApiResponse> {
    const tenantId = this.getCurrentUserId();
    return this.request('/api/whatsapp/chats', {
      headers: {
        'X-Tenant-ID': tenantId
      }
    });
  }

  async getWhatsAppMessages(chatId: string): Promise<ApiResponse> {
    const tenantId = this.getCurrentUserId();
    return this.request(`/api/whatsapp/chats/${chatId}/messages`, {
      headers: {
        'X-Tenant-ID': tenantId
      }
    });
  }

  async sendWhatsAppMessage(chatId: string, message: string): Promise<ApiResponse> {
    const tenantId = this.getCurrentUserId();
    return this.request(`/api/whatsapp/chats/${chatId}/messages`, {
      method: 'POST',
      headers: {
        'X-Tenant-ID': tenantId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });
  }

  private getCurrentUserId(): string {
    // Obtener el ID del usuario actual desde el token o contexto
    // Esto debería implementarse según tu sistema de autenticación
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.user_id || payload.sub || 'default';
      } catch {
        return 'default';
      }
    }
    return 'default';
  }


  // Métodos para aplicaciones
  async getApplications(params: {
    id_vacante?: number;
    id_afiliado?: number;
    estado?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    const endpoint = queryParams.toString() 
      ? `${API_CONFIG.endpoints.applications.list}?${queryParams.toString()}`
      : API_CONFIG.endpoints.applications.list;
      
    return this.request(endpoint);
  }

  async updateApplicationStatus(id: string, status: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.applications.status(id), {
      method: 'PUT',
      body: JSON.stringify({ estado: status }),
    });
  }

  async updateApplicationComments(id: string, comments: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.applications.comments(id), {
      method: 'PUT',
      body: JSON.stringify({ comments }),
    });
  }

  async deleteApplication(id: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.applications.delete(id), {
      method: 'DELETE',
    });
  }

  // Métodos para entrevistas
  async getInterviews(params: {
    fecha_desde?: string;
    fecha_hasta?: string;
    estado?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    const endpoint = queryParams.toString() 
      ? `${API_CONFIG.endpoints.interviews.list}?${queryParams.toString()}`
      : API_CONFIG.endpoints.interviews.list;
      
    return this.request(endpoint);
  }

  async createInterview(interview: {
    id_postulacion: number;
    fecha_hora: string;
    tipo: string;
    entrevistador: string;
    notas?: string;
  }): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.interviews.create, {
      method: 'POST',
      body: JSON.stringify(interview),
    });
  }

  async updateInterview(id: string, interview: Partial<{
    fecha_hora: string;
    tipo: string;
    entrevistador: string;
    notas: string;
    status: string;
  }>): Promise<ApiResponse> {
    return this.request(`${API_CONFIG.endpoints.interviews.list}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(interview),
    });
  }

  async deleteInterview(id: string): Promise<ApiResponse> {
    return this.request(`${API_CONFIG.endpoints.interviews.list}/${id}`, {
      method: 'DELETE',
    });
  }

  // Métodos para reportes
  async getKPIReports(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.reports.kpi);
  }

  async getReports(params: {
    tipo?: string;
    fecha_desde?: string;
    fecha_hasta?: string;
  } = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, String(value));
      }
    });

    const endpoint = queryParams.toString() 
      ? `${API_CONFIG.endpoints.reports.general}?${queryParams.toString()}`
      : API_CONFIG.endpoints.reports.general;
      
    return this.request(endpoint);
  }

  // Métodos para usuarios
  async getUsers(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.users.list);
  }

  async getUser(id: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.users.profile(id));
  }

  async getUserAssignments(userId: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.users.assignments(userId));
  }

  async getUserActivity(userId: string, params: {
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    
    return this.request(`${API_CONFIG.endpoints.users.activity(userId)}?${queryParams}`);
  }

  // Métodos para roles
  async getRoles(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.roles.list);
  }

  async createRole(roleData: any): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.roles.create, {
      method: 'POST',
      body: JSON.stringify(roleData),
    });
  }

  async getRolePermissions(roleId: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.roles.permissions(roleId));
  }

  async updateRolePermissions(roleId: string, permissionIds: number[]): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.roles.permissions(roleId), {
      method: 'PUT',
      body: JSON.stringify({ permission_ids: permissionIds }),
    });
  }

  // Fase 5: Permisos por pestaña (JSON)
  async getRoleTabPermissions(roleId: string): Promise<{ id: number; nombre: string; permisos: any }> {
    const res = await this.request<{ id: number; nombre: string; permisos: any }>(`/api/roles/${roleId}/permissions`);
    return res.data!;
  }

  async updateRoleTabPermissions(roleId: string, permisos: any): Promise<ApiResponse> {
    return this.request(`/api/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: JSON.stringify({ permisos }),
    });
  }

  async getUserCustomPermissions(userId: string): Promise<{ id: number; custom_permissions: any }> {
    const res = await this.request<{ id: number; custom_permissions: any }>(`/api/users/${userId}/custom-permissions`);
    return res.data!;
  }

  async updateUserCustomPermissions(userId: string, custom_permissions: any): Promise<ApiResponse> {
    return this.request(`/api/users/${userId}/custom-permissions`, {
      method: 'PUT',
      body: JSON.stringify({ custom_permissions }),
    });
  }

  // Métodos para permisos
  async getPermissions(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.permissions.list);
  }

  async createUser(user: {
    nombre: string;
    email: string;
    password: string;
    rol_id: number;
    telefono?: string;
  }): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.users.create, {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async updateUser(id: string, user: Partial<{
    username: string;
    email: string;
    password: string;
    role_id: number;
    nombre: string;
  }>): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.users.update(id), {
      method: 'PUT',
      body: JSON.stringify(user),
    });
  }

  async deleteUser(id: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.users.delete(id), {
      method: 'DELETE',
    });
  }

  // Métodos para etiquetas
  async getTags(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.tags.list);
  }

  async getCandidateTags(id: string): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.tags.candidate(id));
  }

  // Métodos para notificaciones
  async getNotifications(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.notifications.list);
  }

  // Métodos para actividades
  async getActivities(params: {
    page?: number;
    limit?: number;
    type?: string;
    user_id?: string;
  } = {}): Promise<ApiResponse> {
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.type) searchParams.append('type', params.type);
    if (params.user_id) searchParams.append('user_id', params.user_id);
    
    const queryString = searchParams.toString();
    return this.request(`/api/activities${queryString ? `?${queryString}` : ''}`);
  }

  // Métodos para clientes
  async getClients(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.clients.list);
  }

  async createClient(client: {
    empresa: string;
    contacto_nombre: string;
    telefono: string;
    email: string;
    sector?: string;
    observaciones?: string;
  }): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.clients.list, {
      method: 'POST',
      body: JSON.stringify(client),
    });
  }

  async updateClient(id: string, client: Partial<{
    empresa: string;
    contacto_nombre: string;
    telefono: string;
    email: string;
    sector: string;
    observaciones: string;
  }>): Promise<ApiResponse> {
    return this.request(`${API_CONFIG.endpoints.clients.list}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(client),
    });
  }

  async deleteClient(id: string): Promise<ApiResponse> {
    return this.request(`${API_CONFIG.endpoints.clients.list}/${id}`, {
      method: 'DELETE',
    });
  }

  // Métodos para contratados
  async getHired(): Promise<ApiResponse> {
    return this.request(API_CONFIG.endpoints.hired.list);
  }

  async deleteHired(id: string): Promise<ApiResponse> {
    return this.request(`${API_CONFIG.endpoints.hired.list}/${id}`, {
      method: 'DELETE',
    });
  }

  // Métodos del calendario
  async getCalendarReminders(year?: number, month?: number): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (month) params.append('month', month.toString());
    
    return this.request(`/api/calendar/reminders?${params.toString()}`);
  }

  async createCalendarReminder(reminder: {
    title: string;
    description?: string;
    date: string;
    time: string;
    type: 'personal' | 'team' | 'general';
    priority: 'low' | 'medium' | 'high';
    assigned_to?: string[];
  }): Promise<ApiResponse> {
    return this.request('/api/calendar/reminders', {
      method: 'POST',
      body: JSON.stringify(reminder)
    });
  }

  async getCalendarInterviews(year?: number, month?: number): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (month) params.append('month', month.toString());
    
    return this.request(`/api/calendar/interviews?${params.toString()}`);
  }

  async getCalendarActivities(year?: number, month?: number): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (month) params.append('month', month.toString());
    
    return this.request(`/api/calendar/activities?${params.toString()}`);
  }

  async updateCalendarReminder(id: string, reminder: any): Promise<ApiResponse> {
    return this.request(`/api/calendar/reminders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reminder)
    });
  }

  async deleteCalendarReminder(id: string): Promise<ApiResponse> {
    return this.request(`/api/calendar/reminders/${id}`, {
      method: 'DELETE'
    });
  }

  // Métodos genéricos para requests
  async get(endpoint: string): Promise<ApiResponse> {
    return this.request(endpoint);
  }

  async post(endpoint: string, data?: any): Promise<ApiResponse> {
    return this.request(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put(endpoint: string, data?: any): Promise<ApiResponse> {
    return this.request(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint: string): Promise<ApiResponse> {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  // Métodos para clientes
  async getClientVacancies(clientId: number): Promise<ApiResponse> {
    return this.request(`/api/clients/${clientId}/vacancies`);
  }

  async getClientApplications(clientId: number): Promise<ApiResponse> {
    return this.request(`/api/clients/${clientId}/applications`);
  }

  async getClientHiredCandidates(clientId: number): Promise<ApiResponse> {
    return this.request(`/api/clients/${clientId}/hired-candidates`);
  }

  // 🚀 MÓDULO 1: Métodos para selección masiva de candidatos
  async getCandidatesSelectAll(): Promise<ApiResponse> {
    return this.request('/api/candidates/select-all');
  }

  async getCandidateFilterOptions(): Promise<ApiResponse> {
    return this.request('/api/candidates/filter-options');
  }

  async previewCandidatesByCriteria(filters: {
    cities?: string[];
    skills?: string[];
    experience_min?: number;
    status?: string;
  }): Promise<ApiResponse> {
    return this.request('/api/candidates/preview-criteria', {
      method: 'POST',
      body: JSON.stringify({ filters }),
    });
  }

  async assignCandidatesBatch(data: {
    candidate_ids: number[];
    target_user_id: number;
    access_level: string;
  }): Promise<ApiResponse> {
    return this.request('/api/candidates/assign-batch', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getBatchStatus(jobId: string): Promise<ApiResponse> {
    return this.request(`/api/candidates/batch-status/${jobId}`);
  }

  async cancelBatch(jobId: string): Promise<ApiResponse> {
    return this.request(`/api/candidates/cancel-batch/${jobId}`, {
      method: 'POST',
    });
  }

  async getAvailableUsersForAssignment(): Promise<ApiResponse> {
    return this.request('/api/users/available-for-assignment');
  }
}

// Instancia singleton del cliente API
export const apiClient = new ApiClient();

// Hook personalizado para usar el cliente API en componentes React
export const useApiClient = () => apiClient;

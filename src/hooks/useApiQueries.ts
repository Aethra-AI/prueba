import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { whatsappApiClient } from '@/lib/whatsapp-api-client';
import { toast } from '@/hooks/use-toast';

// Hooks para Dashboard
export function useDashboardData() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiClient.getDashboardData(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useDashboardMetrics() {
  return useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: async () => {
      try {
        const response = await apiClient.getDashboardMetrics();
        console.log('📊 useDashboardMetrics - Respuesta recibida:', {
          success: response?.success,
          hasData: !!response?.data,
          dataKeys: response?.data ? Object.keys(response.data) : [],
          candidatosActivos: response?.data?.candidatos_mas_activos?.length || 0
        });
        
        // 🔧 VALIDAR fechas en la respuesta
        if (response?.data?.candidatos_mas_activos) {
          response.data.candidatos_mas_activos = response.data.candidatos_mas_activos.map((cand: any) => {
            if (cand.ultimaActividad) {
              try {
                const testDate = new Date(cand.ultimaActividad);
                if (isNaN(testDate.getTime())) {
                  console.warn(`⚠️ Fecha inválida detectada en API response para candidato ${cand.nombre}:`, cand.ultimaActividad);
                  return { ...cand, ultimaActividad: null };
                }
              } catch (e) {
                console.warn(`⚠️ Error validando fecha en API response:`, e);
                return { ...cand, ultimaActividad: null };
              }
            }
            return cand;
          });
        }
        
        return response;
      } catch (error) {
        console.error('❌ Error en useDashboardMetrics:', error);
        throw error;
      }
    },
    staleTime: 2 * 60 * 1000 // 2 minutos para datos más frescos
  });
}

export function useDashboardActivity() {
  return useQuery({
    queryKey: ['dashboard-activity'],
    queryFn: async () => {
      try {
        console.log('📊 useDashboardActivity - Iniciando llamada...');
        const response = await apiClient.getDashboardActivity();
        console.log('📊 useDashboardActivity - Respuesta recibida:', {
          success: response?.success,
          hasData: !!response?.data,
          activitiesCount: response?.data?.length || 0
        });
        
        // 🔧 VALIDAR fechas en actividades
        if (response?.data && Array.isArray(response.data)) {
          response.data = response.data.map((activity: any) => {
            if (activity.created_at) {
              try {
                const testDate = new Date(activity.created_at);
                if (isNaN(testDate.getTime())) {
                  console.warn(`⚠️ Fecha inválida en actividad ${activity.id}:`, activity.created_at);
                  return { ...activity, created_at: null };
                }
              } catch (e) {
                console.warn(`⚠️ Error validando fecha en actividad:`, e);
                return { ...activity, created_at: null };
              }
            }
            return activity;
          });
        }
        
        return response;
      } catch (error) {
        console.error('❌ Error en useDashboardActivity:', error);
        throw error;
      }
    },
    staleTime: 2 * 60 * 1000 // 2 minutos
  });
}

// Hooks para Candidatos
export function useCandidates(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sort?: 'newest' | 'oldest';
} = {}) {
  return useQuery({
    queryKey: ['candidates', params],
    queryFn: () => apiClient.getCandidates(params),
    staleTime: 30 * 1000, // 30 segundos
  });
}

export function useCandidateProfile(candidateId?: string) {
  return useQuery({
    queryKey: ['candidate-profile', candidateId],
    queryFn: () => apiClient.getCandidateProfile(candidateId!),
    enabled: !!candidateId,
    staleTime: 2 * 60 * 1000, // 2 minutos
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      try {
        console.log('📊 useDashboardStats - Iniciando llamada...');
        const response = await apiClient.getDashboardStats();
        console.log('📊 useDashboardStats - Respuesta recibida:', {
          success: response?.success,
          hasData: !!response?.data,
          dataKeys: response?.data ? Object.keys(response.data) : [],
          statsContent: response?.data
        });
        
        // 🔧 VALIDAR respuesta
        if (response?.data) {
          // Asegurar que todos los valores sean válidos
          const stats = response.data;
          if (stats.candidatos_activos) {
            if (typeof stats.candidatos_activos.valor !== 'number' && typeof stats.candidatos_activos.valor !== 'string') {
              console.warn('⚠️ Valor inválido en candidatos_activos.valor:', stats.candidatos_activos.valor);
              stats.candidatos_activos.valor = 0;
            }
          }
        }
        
        return response;
      } catch (error) {
        console.error('❌ Error en useDashboardStats:', error);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchOnWindowFocus: false
  });
}

// WhatsApp Hooks
export function useWhatsAppSession() {
  return useQuery({
    queryKey: ['whatsapp-session'],
    queryFn: () => whatsappApiClient.getSessionStatus(),
    refetchInterval: 5000, // Refrescar cada 5 segundos
    staleTime: 1000, // 1 segundo
  });
}

export function useWhatsAppChats() {
  return useQuery({
    queryKey: ['whatsapp-chats'],
    queryFn: () => whatsappApiClient.getChats(),
    refetchInterval: 10000, // Refrescar cada 10 segundos
    staleTime: 5000, // 5 segundos
  });
}

export function useWhatsAppMessages(chatId?: string) {
  return useQuery({
    queryKey: ['whatsapp-messages', chatId],
    queryFn: () => whatsappApiClient.getMessages(chatId!),
    enabled: !!chatId,
    refetchInterval: 3000, // Refrescar cada 3 segundos
    staleTime: 1000, // 1 segundo
  });
}

export function useInitWhatsAppSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => whatsappApiClient.initSession(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsapp-session'] });
    },
  });
}

export function useCloseWhatsAppSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => whatsappApiClient.closeSession(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsapp-session'] });
      queryClient.invalidateQueries({ queryKey: ['whatsapp-chats'] });
      queryClient.invalidateQueries({ queryKey: ['whatsapp-messages'] });
    },
  });
}

export function useSendWhatsAppMessage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ chatId, message }: { chatId: string; message: string }) => 
      whatsappApiClient.sendMessage(chatId, message),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['whatsapp-messages', variables.chatId] 
      });
      queryClient.invalidateQueries({ queryKey: ['whatsapp-chats'] });
    },
  });
}

export function useSearchCandidates(params: {
  q?: string;
  tags?: string;
  registered_today?: boolean;
  status?: string;
  availability?: string;
  min_score?: number;
  page?: number;
  limit?: number;
} = {}) {
  return useQuery({
    queryKey: ['candidates-search', params],
    queryFn: () => apiClient.searchCandidates(params),
    staleTime: 30 * 1000, // 30 segundos
  });
}


export function useUpdateCandidateScore() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, score, reason }: { id: string; score: number; reason?: string }) =>
      apiClient.updateCandidateScore(id, score, reason),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['candidate', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      toast({
        title: "Puntuación actualizada",
        description: "La puntuación del candidato se ha actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar la puntuación",
        variant: "destructive",
      });
    },
  });
}

export function useAddCandidateInteraction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, interaction }: { 
      id: string; 
      interaction: {
        tipo: string;
        notas: string;
        siguiente_accion?: string;
        fecha_siguiente_accion?: string;
      };
    }) => apiClient.addCandidateInteraction(id, interaction),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['candidate', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      toast({
        title: "Interacción registrada",
        description: "La interacción se ha registrado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al registrar la interacción",
        variant: "destructive",
      });
    },
  });
}

// Hooks para Vacantes
export function useVacancies(params: {
  status?: string;
  page?: number;
  limit?: number;
} = {}) {
  return useQuery({
    queryKey: ['vacancies', params],
    queryFn: () => apiClient.getVacancies(params),
    staleTime: 60 * 1000, // 1 minuto
  });
}

export function useActiveVacancies() {
  return useQuery({
    queryKey: ['vacancies', 'active'],
    queryFn: () => apiClient.getActiveVacancies(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useCreateVacancy() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (vacancy: {
      id_cliente: number;
      cargo_solicitado: string;
      descripcion?: string;
      ciudad: string;
      requisitos: string;
      salario_min?: number;
      salario_max?: number;
      salario?: number;
    }) => apiClient.createVacancy(vacancy),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacancies'] });
      toast({
        title: "Vacante creada",
        description: "La vacante se ha creado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al crear la vacante",
        variant: "destructive",
      });
    },
  });
}

export function useVacancyPipeline(id: string) {
  return useQuery({
    queryKey: ['vacancy', id, 'pipeline'],
    queryFn: () => apiClient.getVacancyPipeline(id),
    enabled: !!id,
  });
}

export function useUpdateVacancyStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiClient.updateVacancyStatus(id, status),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['vacancies'] });
      queryClient.invalidateQueries({ queryKey: ['vacancy', variables.id] });
      toast({
        title: "Estado actualizado",
        description: "El estado de la vacante se ha actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el estado",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteVacancy() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteVacancy(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacancies'] });
      toast({
        title: "Vacante eliminada",
        description: "La vacante se ha eliminado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al eliminar la vacante",
        variant: "destructive",
      });
    },
  });
}

// Hooks para Aplicaciones
export function useApplications(params: {
  id_vacante?: number;
  id_afiliado?: number;
  estado?: string;
  page?: number;
  limit?: number;
} = {}) {
  return useQuery({
    queryKey: ['applications', params],
    queryFn: () => apiClient.getApplications(params),
    staleTime: 30 * 1000, // 30 segundos
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiClient.updateApplicationStatus(id, status),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast({
        title: "Estado actualizado",
        description: "El estado de la aplicación se ha actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el estado",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateApplicationComments() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, comments }: { id: string; comments: string }) =>
      apiClient.updateApplicationComments(id, comments),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast({
        title: "Comentarios actualizados",
        description: "Los comentarios se han actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar los comentarios",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteApplication() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast({
        title: "Aplicación eliminada",
        description: "La aplicación se ha eliminado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al eliminar la aplicación",
        variant: "destructive",
      });
    },
  });
}

// Hooks para Entrevistas
export function useInterviews(params: {
  fecha_desde?: string;
  fecha_hasta?: string;
  estado?: string;
  page?: number;
  limit?: number;
} = {}) {
  return useQuery({
    queryKey: ['interviews', params],
    queryFn: () => apiClient.getInterviews(params),
    staleTime: 30 * 1000, // 30 segundos
  });
}

export function useCreateInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (interview: {
      id_postulacion: number;
      fecha_hora: string;
      tipo: string;
      entrevistador: string;
      notas?: string;
    }) => apiClient.createInterview(interview),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast({
        title: "Entrevista programada",
        description: "La entrevista se ha programado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al programar la entrevista",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, interview }: { 
      id: string; 
      interview: Partial<{
        fecha_hora: string;
        tipo: string;
        entrevistador: string;
        notas: string;
        status: string;
      }>;
    }) => apiClient.updateInterview(id, interview),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      toast({
        title: "Entrevista actualizada",
        description: "La entrevista se ha actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar la entrevista",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteInterview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteInterview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      toast({
        title: "Entrevista cancelada",
        description: "La entrevista se ha cancelado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al cancelar la entrevista",
        variant: "destructive",
      });
    },
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (client: {
      empresa: string;
      contacto_nombre: string;
      telefono: string;
      email: string;
      sector?: string;
      observaciones?: string;
    }) => apiClient.createClient(client),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast({
        title: "Cliente creado",
        description: "El cliente se ha creado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al crear el cliente",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, client }: { 
      id: string; 
      client: Partial<{
        empresa: string;
        contacto_nombre: string;
        telefono: string;
        email: string;
        sector: string;
        observaciones: string;
      }>;
    }) => apiClient.updateClient(id, client),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast({
        title: "Cliente actualizado",
        description: "El cliente se ha actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el cliente",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteClient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast({
        title: "Cliente eliminado",
        description: "El cliente se ha eliminado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al eliminar el cliente",
        variant: "destructive",
      });
    },
  });
}

// Hooks para Reportes
export function useKPIReports() {
  return useQuery({
    queryKey: ['reports', 'kpi'],
    queryFn: () => apiClient.getKPIReports(),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

export function useReports(params: {
  tipo?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
} = {}) {
  return useQuery({
    queryKey: ['reports', params],
    queryFn: () => apiClient.getReports(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hooks para Usuarios
export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => apiClient.getUsers(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (user: {
      nombre: string;
      email: string;
      password: string;
      rol_id: number;
      telefono?: string;
    }) => apiClient.createUser(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Usuario creado",
        description: "El usuario se ha creado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al crear el usuario",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, user }: { 
      id: string; 
      user: Partial<{
        username: string;
        email: string;
        password: string;
        role_id: number;
        nombre: string;
      }>;
    }) => apiClient.updateUser(id, user),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user', variables.id] });
      toast({
        title: "Usuario actualizado",
        description: "El usuario se ha actualizado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el usuario",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Usuario eliminado",
        description: "El usuario se ha eliminado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al eliminar el usuario",
        variant: "destructive",
      });
    },
  });
}

// Hooks para Etiquetas
export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: () => apiClient.getTags(),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

export function useCandidateTags(id: string) {
  return useQuery({
    queryKey: ['candidate', id, 'tags'],
    queryFn: () => apiClient.getCandidateTags(id),
    enabled: !!id,
  });
}

// Hooks para Notificaciones
export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiClient.getNotifications(),
    staleTime: 30 * 1000, // 30 segundos
    refetchInterval: 60 * 1000, // Refetch cada minuto
  });
}

// Hook para Actividades
export function useActivities(params: {
  page?: number;
  limit?: number;
  type?: string;
  user_id?: string;
} = {}) {
  return useQuery({
    queryKey: ['activities', params],
    queryFn: () => apiClient.getActivities(params),
    staleTime: 30 * 1000, // 30 segundos
    refetchInterval: 60 * 1000, // Refetch cada minuto
  });
}

// Hooks para Clientes
export function useClients() {
  return useQuery({
    queryKey: ['clients'],
    queryFn: () => apiClient.getClients(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hooks para Contratados
export function useHired() {
  return useQuery({
    queryKey: ['hired'],
    queryFn: () => apiClient.getHired(),
    staleTime: 30 * 1000, // 30 segundos
  });
}

export function useDeleteHired() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteHired(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hired'] });
      toast({
        title: "Contratación eliminada",
        description: "La contratación se ha eliminado correctamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Error al eliminar la contratación",
        variant: "destructive",
      });
    },
  });
}

// Hooks adicionales para gestión de usuarios y roles
export function useUserAssignments(userId: string) {
  return useQuery({
    queryKey: ['user-assignments', userId],
    queryFn: () => apiClient.getUserAssignments(userId),
    staleTime: 2 * 60 * 1000, // 2 minutos
    enabled: !!userId,
  });
}

export function useUserActivity(userId: string, params: { page?: number; limit?: number } = {}) {
  return useQuery({
    queryKey: ['user-activity', userId, params],
    queryFn: () => apiClient.getUserActivity(userId, params),
    staleTime: 1 * 60 * 1000, // 1 minuto
    enabled: !!userId,
  });
}

export function useRoles() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: () => apiClient.getRoles(),
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

export function usePermissions() {
  return useQuery({
    queryKey: ['permissions'],
    queryFn: () => apiClient.getPermissions(),
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}

export function useRolePermissions(roleId: string) {
  return useQuery({
    queryKey: ['role-permissions', roleId],
    queryFn: () => apiClient.getRolePermissions(roleId),
    staleTime: 5 * 60 * 1000, // 5 minutos
    enabled: !!roleId,
  });
}

export function useCreateRole() {
  return useMutation({
    mutationFn: (roleData: any) => apiClient.createRole(roleData),
    onSuccess: () => {
      toast({
        title: "Rol creado",
        description: "El rol se ha creado exitosamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Error al crear el rol",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateRolePermissions() {
  return useMutation({
    mutationFn: ({ roleId, permissionIds }: { roleId: string; permissionIds: number[] }) => 
      apiClient.updateRolePermissions(roleId, permissionIds),
    onSuccess: () => {
      toast({
        title: "Permisos actualizados",
        description: "Los permisos del rol se han actualizado exitosamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Error al actualizar los permisos",
        variant: "destructive",
      });
    },
  });
}

// Fase 5: Hooks avanzados de permisos por pestaña
export function useRoleTabPermissions(roleId: string) {
  return useQuery({
    queryKey: ['role-tab-permissions', roleId],
    queryFn: () => apiClient.getRoleTabPermissions(roleId),
    enabled: !!roleId,
    staleTime: 60 * 1000,
  });
}

export function useUpdateRoleTabPermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, permisos }: { roleId: string; permisos: any }) =>
      apiClient.updateRoleTabPermissions(roleId, permisos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast({ title: 'Permisos actualizados', description: 'Permisos del rol guardados.' });
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'No se pudo guardar', variant: 'destructive' });
    },
  });
}

export function useUserCustomPerms(userId: string) {
  return useQuery({
    queryKey: ['user-custom-perms', userId],
    queryFn: () => apiClient.getUserCustomPermissions(userId),
    enabled: !!userId,
    staleTime: 60 * 1000,
  });
}

export function useUpdateUserCustomPerms() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, custom_permissions }: { userId: string; custom_permissions: any }) =>
      apiClient.updateUserCustomPermissions(userId, custom_permissions),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user-custom-perms', variables.userId] });
      toast({ title: 'Overrides guardados', description: 'Permisos personalizados actualizados.' });
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'No se pudo guardar', variant: 'destructive' });
    },
  });
}

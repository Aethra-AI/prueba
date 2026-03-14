// 🔐 MÓDULO F2: Hooks de permisos
import { useAuth } from '@/contexts/AuthContext';

export type ResourceType = 
  | 'candidate' 
  | 'vacancy' 
  | 'application' 
  | 'interview' 
  | 'client' 
  | 'hired'
  | 'team';

export type ActionType = 'create' | 'read' | 'write' | 'full';

/**
 * Hook para verificar permisos del usuario actual
 */
export function usePermissions() {
  const { user, hasPermission, isAdmin, isSupervisor, isRecruiter, canManageTeams } = useAuth();

  /**
   * Verifica si el usuario puede realizar una acción en un recurso
   */
  const can = (resource: ResourceType, action: ActionType): boolean => {
    // Admin siempre puede todo
    if (isAdmin()) return true;
    
    // Verificar permisos específicos
    return hasPermission(resource, action);
  };

  /**
   * Verifica si el usuario puede ver un recurso
   */
  const canView = (resource: ResourceType): boolean => {
    return can(resource, 'read');
  };

  /**
   * Verifica si el usuario puede crear un recurso
   */
  const canCreate = (resource: ResourceType): boolean => {
    return can(resource, 'create');
  };

  /**
   * Verifica si el usuario puede editar un recurso
   */
  const canEdit = (resource: ResourceType): boolean => {
    return can(resource, 'write');
  };

  /**
   * Verifica si el usuario puede eliminar un recurso
   */
  const canDelete = (resource: ResourceType): boolean => {
    return can(resource, 'full');
  };

  /**
   * Verifica si el usuario puede gestionar equipos
   */
  const canManageTeam = (): boolean => {
    return canManageTeams();
  };

  /**
   * Obtiene el rol del usuario
   */
  const getRole = (): string => {
    return user?.role || 'Reclutador';
  };

  /**
   * Verifica si el recurso pertenece al usuario
   */
  const isOwnResource = (createdByUserId?: number): boolean => {
    if (!user || !createdByUserId) return false;
    return user.id === createdByUserId;
  };

  /**
   * Verifica si el recurso pertenece al equipo del usuario
   */
  const isTeamResource = (createdByUserId?: number): boolean => {
    if (!user || !createdByUserId) return false;
    if (!isSupervisor()) return false;
    return user.team_members?.includes(createdByUserId) || false;
  };

  return {
    can,
    canView,
    canCreate,
    canEdit,
    canDelete,
    canManageTeam,
    getRole,
    isOwnResource,
    isTeamResource,
    isAdmin: isAdmin(),
    isSupervisor: isSupervisor(),
    isRecruiter: isRecruiter(),
  };
}


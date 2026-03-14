// 🔐 MÓDULO F2: Hook para gestión de equipos
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getApiUrl } from '@/config/api';

export interface TeamMember {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  rol_nombre: string;
  assigned_at: string;
  team_structure_id: number;
}

export interface AvailableMember {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  rol_nombre: string;
}

export interface TeamData {
  supervisor: {
    id: number;
    nombre: string;
    email: string;
  };
  team_members: TeamMember[];
  total_members: number;
}

/**
 * Hook para gestionar equipos de trabajo
 */
export function useTeam() {
  const { token, canManageTeams } = useAuth();
  const [teamData, setTeamData] = useState<TeamData | null>(null);
  const [availableMembers, setAvailableMembers] = useState<AvailableMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Cargar equipo del supervisor actual
   */
  const loadMyTeam = async (supervisorId?: number) => {
    if (!canManageTeams()) {
      setError('No tienes permisos para ver equipos');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const API_BASE_URL = getApiUrl();
      const url = supervisorId 
        ? `${API_BASE_URL}/teams/my-team?supervisor_id=${supervisorId}`
        : `${API_BASE_URL}/teams/my-team`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al cargar el equipo');
      }

      const data = await response.json();
      setTeamData(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error en loadMyTeam:', err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Cargar miembros disponibles para agregar
   */
  const loadAvailableMembers = async (supervisorId?: number) => {
    if (!canManageTeams()) {
      setError('No tienes permisos para ver miembros disponibles');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const API_BASE_URL = getApiUrl();
      const url = supervisorId 
        ? `${API_BASE_URL}/teams/available-members?supervisor_id=${supervisorId}`
        : `${API_BASE_URL}/teams/available-members`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al cargar miembros disponibles');
      }

      const data = await response.json();
      setAvailableMembers(data.available_members || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error en loadAvailableMembers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Agregar un miembro al equipo
   */
  const addMember = async (teamMemberId: number, supervisorId?: number): Promise<boolean> => {
    if (!canManageTeams()) {
      setError('No tienes permisos para agregar miembros');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const API_BASE_URL = getApiUrl();
      const response = await fetch(`${API_BASE_URL}/teams/members`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          team_member_id: teamMemberId,
          supervisor_id: supervisorId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al agregar miembro');
      }

      // Recargar equipo
      await loadMyTeam(supervisorId);
      await loadAvailableMembers(supervisorId);
      
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error en addMember:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Remover un miembro del equipo
   */
  const removeMember = async (teamMemberId: number, supervisorId?: number): Promise<boolean> => {
    if (!canManageTeams()) {
      setError('No tienes permisos para remover miembros');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const API_BASE_URL = getApiUrl();
      const url = supervisorId 
        ? `${API_BASE_URL}/teams/members/${teamMemberId}?supervisor_id=${supervisorId}`
        : `${API_BASE_URL}/teams/members/${teamMemberId}`;

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al remover miembro');
      }

      // Recargar equipo
      await loadMyTeam(supervisorId);
      await loadAvailableMembers(supervisorId);
      
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      console.error('Error en removeMember:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    teamData,
    availableMembers,
    isLoading,
    error,
    loadMyTeam,
    loadAvailableMembers,
    addMember,
    removeMember,
  };
}


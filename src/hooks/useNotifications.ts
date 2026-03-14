// 🔔 MÓDULO 3: Hook para gestionar notificaciones en tiempo real
import { useState, useEffect, useCallback } from 'react';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { isValidDate } from '@/lib/date';

export interface Notification {
  id: number;
  user_id: number;
  tenant_id: number;
  tipo: string;
  titulo: string;
  mensaje: string;
  prioridad: 'alta' | 'media' | 'baja';
  leida: boolean;
  metadata?: any;
  created_at: string;
  read_at?: string;
}

interface UseNotificationsReturn {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: number) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useNotifications(): UseNotificationsReturn {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calcular notificaciones no leídas
  const unreadCount = notifications.filter(n => !n.leida).length;

  // Cargar notificaciones
  const loadNotifications = useCallback(async () => {
    if (!token) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${getApiUrl()}/api/notifications/user`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        // 🔧 VALIDAR Y SANITIZAR fechas en notificaciones
        const validNotifications = (data.notifications || []).map((notif: Notification) => {
          if (notif.created_at) {
            try {
              const testDate = new Date(notif.created_at);
              if (!isValidDate(testDate)) {
                console.warn(`⚠️ Fecha inválida en notificación ${notif.id}:`, notif.created_at);
                // Usar fecha actual como fallback
                return { ...notif, created_at: new Date().toISOString() };
              }
            } catch (e) {
              console.warn(`⚠️ Error validando fecha en notificación ${notif.id}:`, e);
              return { ...notif, created_at: new Date().toISOString() };
            }
          } else {
            // Si no hay created_at, usar fecha actual
            return { ...notif, created_at: new Date().toISOString() };
          }
          return notif;
        });
        setNotifications(validNotifications);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Error al cargar notificaciones');
      }
    } catch (err) {
      console.error('Error loading notifications:', err);
      setError('Error de conexión');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  // Marcar como leída
  const markAsRead = useCallback(async (notificationId: number) => {
    if (!token) return;

    try {
      const response = await fetch(`${getApiUrl()}/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Actualizar estado local
        setNotifications(prev =>
          prev.map(n =>
            n.id === notificationId ? { ...n, leida: true, read_at: new Date().toISOString() } : n
          )
        );
      } else {
        toast.error('Error al marcar notificación como leída');
      }
    } catch (err) {
      console.error('Error marking notification as read:', err);
      toast.error('Error de conexión');
    }
  }, [token]);

  // Marcar todas como leídas
  const markAllAsRead = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${getApiUrl()}/api/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Actualizar estado local
        setNotifications(prev =>
          prev.map(n => ({ ...n, leida: true, read_at: new Date().toISOString() }))
        );
        toast.success('Todas las notificaciones marcadas como leídas');
      } else {
        toast.error('Error al marcar notificaciones como leídas');
      }
    } catch (err) {
      console.error('Error marking all as read:', err);
      toast.error('Error de conexión');
    }
  }, [token]);

  // Eliminar notificación
  const deleteNotification = useCallback(async (notificationId: number) => {
    if (!token) return;

    try {
      const response = await fetch(`${getApiUrl()}/api/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Actualizar estado local
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        toast.success('Notificación eliminada');
      } else {
        toast.error('Error al eliminar notificación');
      }
    } catch (err) {
      console.error('Error deleting notification:', err);
      toast.error('Error de conexión');
    }
  }, [token]);

  // Cargar notificaciones al montar y cada 30 segundos
  useEffect(() => {
    loadNotifications();

    // Polling cada 30 segundos
    const interval = setInterval(() => {
      loadNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [loadNotifications]);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: loadNotifications
  };
}

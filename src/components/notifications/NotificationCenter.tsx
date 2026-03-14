// 🔔 MÓDULO 3: Centro de notificaciones completo
import React, { useState } from 'react';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Trash2, 
  X,
  AlertCircle,
  Info,
  CheckCircle,
  AlertTriangle,
  Users,
  Briefcase,
  Calendar,
  MessageSquare,
  UserPlus,
  FileText,
  DollarSign,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useNotifications, type Notification } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { isValidDate } from '@/lib/date';

export function NotificationCenter() {
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh
  } = useNotifications();

  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');

  // Filtrar notificaciones según tab activo
  const filteredNotifications = activeTab === 'unread'
    ? notifications.filter(n => !n.leida)
    : notifications;

  // Obtener icono según tipo de notificación
  const getNotificationIcon = (tipo: string) => {
    switch (tipo) {
      case 'candidato':
        return <Users className="h-4 w-4" />;
      case 'vacante':
        return <Briefcase className="h-4 w-4" />;
      case 'entrevista':
        return <Calendar className="h-4 w-4" />;
      case 'postulacion':
        return <FileText className="h-4 w-4" />;
      case 'contratacion':
        return <DollarSign className="h-4 w-4" />;
      case 'mensaje':
        return <MessageSquare className="h-4 w-4" />;
      case 'sistema':
        return <Info className="h-4 w-4" />;
      case 'alerta':
        return <AlertTriangle className="h-4 w-4" />;
      case 'exito':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  // Obtener color según prioridad
  const getPriorityColor = (prioridad: string) => {
    switch (prioridad) {
      case 'alta':
        return 'text-red-600 bg-red-50';
      case 'media':
        return 'text-yellow-600 bg-yellow-50';
      case 'baja':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  // Manejar click en notificación
  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.leida) {
      await markAsRead(notification.id);
    }

    // Si tiene metadata con URL, navegar
    if (notification.metadata?.url) {
      window.location.href = notification.metadata.url;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-destructive text-destructive-foreground text-xs">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-[400px] p-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            <h3 className="font-semibold">Notificaciones</h3>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {unreadCount} nueva{unreadCount !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={refresh}
              disabled={isLoading}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="h-8 px-2 text-xs"
              >
                <CheckCheck className="h-4 w-4 mr-1" />
                Marcar todas
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'all' | 'unread')} className="w-full">
          <TabsList className="w-full grid grid-cols-2 rounded-none border-b">
            <TabsTrigger value="all" className="rounded-none">
              Todas ({notifications.length})
            </TabsTrigger>
            <TabsTrigger value="unread" className="rounded-none">
              No leídas ({unreadCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="m-0">
            <ScrollArea className="h-[400px]">
              {isLoading && notifications.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-muted-foreground">
                  <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                  Cargando...
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                  <Bell className="h-8 w-8 mb-2 opacity-50" />
                  <p className="text-sm">
                    {activeTab === 'unread' ? 'No hay notificaciones sin leer' : 'No hay notificaciones'}
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        "p-4 hover:bg-muted/50 transition-colors cursor-pointer group",
                        !notification.leida && "bg-blue-50/50"
                      )}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div className={cn(
                          "p-2 rounded-full flex-shrink-0",
                          getPriorityColor(notification.prioridad)
                        )}>
                          {getNotificationIcon(notification.tipo)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p className={cn(
                                "text-sm font-medium",
                                !notification.leida && "font-semibold"
                              )}>
                                {notification.titulo}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                {notification.mensaje}
                              </p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!notification.leida && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(notification.id);
                                  }}
                                >
                                  <Check className="h-3 w-3" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {/* Metadata */}
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-muted-foreground">
                              {(() => {
                                try {
                                  const notificationDate = new Date(notification.created_at);
                                  if (!isValidDate(notificationDate)) {
                                    return 'Reciente';
                                  }
                                  return formatDistanceToNow(notificationDate, {
                                    addSuffix: true,
                                    locale: es
                                  });
                                } catch (e) {
                                  return 'Reciente';
                                }
                              })()}
                            </span>
                            {!notification.leida && (
                              <Badge variant="secondary" className="text-xs px-1.5 py-0">
                                Nueva
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs px-1.5 py-0 capitalize">
                              {notification.prioridad}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t bg-muted/30">
            <Button variant="ghost" size="sm" className="w-full text-xs" asChild>
              <a href="/notifications">Ver todas las notificaciones</a>
            </Button>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

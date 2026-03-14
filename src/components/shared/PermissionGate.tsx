// 🔐 MÓDULO F3: Componente para control de acceso basado en permisos
import React, { ReactNode } from 'react';
import { usePermissions, ResourceType, ActionType } from '@/hooks/usePermissions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield } from 'lucide-react';

interface PermissionGateProps {
  resource: ResourceType;
  action: ActionType;
  children: ReactNode;
  fallback?: ReactNode;
  showMessage?: boolean;
}

/**
 * Componente que muestra/oculta contenido basado en permisos
 * 
 * Uso:
 * <PermissionGate resource="vacancy" action="create">
 *   <Button>Crear Vacante</Button>
 * </PermissionGate>
 */
export function PermissionGate({ 
  resource, 
  action, 
  children, 
  fallback,
  showMessage = false 
}: PermissionGateProps) {
  const { can } = usePermissions();

  const hasAccess = can(resource, action);

  if (!hasAccess) {
    if (showMessage) {
      return (
        <Alert variant="destructive" className="my-4">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            No tienes permisos para {action === 'create' ? 'crear' : action === 'read' ? 'ver' : action === 'write' ? 'editar' : 'eliminar'} este recurso.
          </AlertDescription>
        </Alert>
      );
    }
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}

/**
 * Componente simplificado para mostrar/ocultar botones de creación
 */
export function CanCreate({ resource, children }: { resource: ResourceType; children: ReactNode }) {
  return (
    <PermissionGate resource={resource} action="create">
      {children}
    </PermissionGate>
  );
}

/**
 * Componente simplificado para mostrar/ocultar botones de edición
 */
export function CanEdit({ resource, children }: { resource: ResourceType; children: ReactNode }) {
  return (
    <PermissionGate resource={resource} action="write">
      {children}
    </PermissionGate>
  );
}

/**
 * Componente simplificado para mostrar/ocultar botones de eliminación
 */
export function CanDelete({ resource, children }: { resource: ResourceType; children: ReactNode }) {
  return (
    <PermissionGate resource={resource} action="full">
      {children}
    </PermissionGate>
  );
}


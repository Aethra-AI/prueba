// 🔐 MÓDULO F3: Componente para control de acceso basado en roles
import React, { ReactNode } from 'react';
import { useAuth, UserRole } from '@/contexts/AuthContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldAlert } from 'lucide-react';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
  fallback?: ReactNode;
  showMessage?: boolean;
}

/**
 * Componente que muestra/oculta contenido basado en roles
 * 
 * Uso:
 * <RoleGuard allowedRoles={['Administrador', 'Supervisor']}>
 *   <TeamManagementPanel />
 * </RoleGuard>
 */
export function RoleGuard({ 
  allowedRoles, 
  children, 
  fallback,
  showMessage = false 
}: RoleGuardProps) {
  const { user } = useAuth();

  const hasRole = user?.role && allowedRoles.includes(user.role);

  if (!hasRole) {
    if (showMessage) {
      return (
        <Alert variant="destructive" className="my-4">
          <ShieldAlert className="h-4 w-4" />
          <AlertDescription>
            No tienes acceso a esta sección. Se requiere rol: {allowedRoles.join(' o ')}.
          </AlertDescription>
        </Alert>
      );
    }
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
}

/**
 * Componente simplificado solo para Admins
 */
export function AdminOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleGuard allowedRoles={['Administrador']} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

/**
 * Componente simplificado para Admins y Supervisores
 */
export function ManagersOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RoleGuard allowedRoles={['Administrador', 'Supervisor']} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}


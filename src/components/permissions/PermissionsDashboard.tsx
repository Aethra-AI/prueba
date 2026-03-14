// 🔐 MÓDULO 2: Dashboard principal de permisos
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  BarChart, 
  Users,
  Settings,
  Info,
  RefreshCw,
  Download
} from 'lucide-react';
import { PermissionsStatsCards } from './PermissionsStatsCards';
import { PermissionsMatrix } from './PermissionsMatrix';
import { toast } from 'sonner';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';

interface PermissionsDashboardProps {
  users: any[];
  roles: any[];
  permissions: any[];
  onRefresh?: () => void;
}

export function PermissionsDashboard({ 
  users, 
  roles, 
  permissions,
  onRefresh 
}: PermissionsDashboardProps) {
  const { token } = useAuth();
  const [rolePermissions, setRolePermissions] = useState<Record<string, any>>({});
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadAllRolePermissions();
  }, [roles]);

  const loadAllRolePermissions = async () => {
    setIsLoadingPermissions(true);
    try {
      const permissionsMap: Record<string, any> = {};
      
      // Cargar permisos de cada rol
      for (const role of roles) {
        try {
          const response = await fetch(`${getApiUrl()}/api/roles/${role.id}/permissions`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            permissionsMap[role.id] = data.permissions || {};
          }
        } catch (error) {
          console.error(`Error loading permissions for role ${role.id}:`, error);
        }
      }
      
      setRolePermissions(permissionsMap);
    } catch (error) {
      console.error('Error loading role permissions:', error);
      toast.error('Error al cargar permisos de roles');
    } finally {
      setIsLoadingPermissions(false);
    }
  };

  const handlePermissionClick = (roleId: number, resource: string, action: string) => {
    const role = roles.find(r => r.id === roleId);
    toast.info(`Permiso: ${role?.nombre || role?.name} - ${resource} - ${action}`, {
      description: 'Haz clic en "Editar Rol" para modificar permisos'
    });
  };

  const handleExportReport = () => {
    // Generar reporte completo
    const report = {
      fecha: new Date().toISOString(),
      total_roles: roles.length,
      total_usuarios: users.length,
      total_permisos: permissions.length,
      roles: roles.map(role => ({
        nombre: role.nombre || role.name,
        usuarios: users.filter(u => u.rol === role.nombre || u.role === role.name).length,
        permisos: rolePermissions[role.id] || {}
      }))
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-permisos-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    toast.success('Reporte exportado exitosamente');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-blue-600" />
            Dashboard de Permisos
          </h2>
          <p className="text-muted-foreground mt-1">
            Visualiza y gestiona permisos del sistema de forma centralizada
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportReport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar Reporte
          </Button>
        </div>
      </div>

      {/* Información */}
      <Alert className="bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-900">
          <strong>Dashboard de Permisos:</strong> Aquí puedes ver una vista general de todos los permisos del sistema,
          roles configurados y usuarios asignados. Usa la matriz para identificar rápidamente qué roles tienen acceso a cada recurso.
        </AlertDescription>
      </Alert>

      {/* Estadísticas */}
      <PermissionsStatsCards 
        roles={roles}
        users={users}
        permissions={permissions}
      />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart className="h-4 w-4" />
            Vista General
          </TabsTrigger>
          <TabsTrigger value="matrix" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Matriz de Permisos
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Por Usuario
          </TabsTrigger>
        </TabsList>

        {/* Tab: Vista General */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Distribución de usuarios por rol */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Distribución de Usuarios por Rol</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {roles.map(role => {
                    const userCount = users.filter(u => 
                      u.rol === role.nombre || u.role === role.name
                    ).length;
                    const percentage = users.length > 0 
                      ? Math.round((userCount / users.length) * 100) 
                      : 0;

                    return (
                      <div key={role.id} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{role.nombre || role.name}</span>
                          <span className="text-muted-foreground">
                            {userCount} usuario{userCount !== 1 ? 's' : ''} ({percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Resumen de permisos por rol */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Permisos por Rol</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {roles.map(role => {
                    const perms = rolePermissions[role.id] || {};
                    const permCount = Object.keys(perms).length;

                    return (
                      <div key={role.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <Shield className="h-4 w-4 text-blue-600" />
                          <div>
                            <div className="font-medium text-sm">{role.nombre || role.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {permCount} recurso{permCount !== 1 ? 's' : ''} configurado{permCount !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab: Matriz de Permisos */}
        <TabsContent value="matrix">
          {isLoadingPermissions ? (
            <Card>
              <CardContent className="p-12 text-center">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Cargando permisos...</p>
              </CardContent>
            </Card>
          ) : (
            <PermissionsMatrix
              roles={roles}
              rolePermissions={rolePermissions}
              onPermissionClick={handlePermissionClick}
            />
          )}
        </TabsContent>

        {/* Tab: Por Usuario */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Permisos por Usuario</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {users.slice(0, 10).map(user => (
                  <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">{user.nombre || user.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {user.rol || user.role} • {user.email}
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      Ver Permisos
                    </Button>
                  </div>
                ))}
                {users.length > 10 && (
                  <div className="text-center text-sm text-muted-foreground pt-2">
                    Mostrando 10 de {users.length} usuarios
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

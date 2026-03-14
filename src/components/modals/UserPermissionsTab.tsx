// 🔐 Tab de Permisos Personalizados para Admin
// Solo visible para Administradores
// Permite configurar permisos granulares por usuario

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { 
  Shield, 
  Users, 
  Briefcase, 
  Building, 
  FileText, 
  Calendar,
  BarChart,
  DollarSign,
  MessageSquare,
  Tag,
  Mail,
  Loader2,
  Info,
  Save
} from 'lucide-react';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface UserPermissionsTabProps {
  user: any;
}

interface Permissions {
  candidates?: {
    view_scope?: string;
    create?: boolean;
    edit_scope?: string;
    delete_scope?: string;
    upload_excel?: boolean;
    export?: boolean;
  };
  vacancies?: {
    view_scope?: string;
    create?: boolean;
    edit_scope?: string;
    delete_scope?: string;
    close?: boolean;
  };
  clients?: {
    view_scope?: string;
    create?: boolean;
    edit_scope?: string;
    delete_scope?: string;
    view_financial?: boolean;
  };
  applications?: {
    view_scope?: string;
    create?: boolean;
    edit_scope?: string;
    delete_scope?: string;
  };
  interviews?: {
    view_scope?: string;
    create?: boolean;
    edit_scope?: string;
    delete_scope?: string;
  };
  hired?: {
    view_scope?: string;
    create?: boolean;
    register_payment?: boolean;
    delete?: boolean;
  };
  dashboard?: {
    view_scope?: string;
    view_financial?: boolean;
  };
  reports?: {
    view_scope?: string;
    export?: boolean;
  };
  users?: {
    view_scope?: string;
    create?: boolean;
    edit_scope?: string;
    delete?: boolean;
    assign_resources?: boolean;
  };
  teams?: {
    manage?: boolean;
  };
  tags?: {
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
  templates?: {
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
  whatsapp?: {
    view_conversations?: boolean;
    send_messages?: boolean;
    manage_config?: boolean;
    manage_templates?: boolean;
  };
}

export function UserPermissionsTab({ user }: UserPermissionsTabProps) {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [rolePermissions, setRolePermissions] = useState<Permissions>({});
  const [customPermissions, setCustomPermissions] = useState<Permissions>({});
  const [effectivePermissions, setEffectivePermissions] = useState<Permissions>({});

  useEffect(() => {
    if (user) {
      loadPermissions();
    }
  }, [user]);

  const loadPermissions = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${getApiUrl()}/api/users/${user.id}/custom-permissions`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setRolePermissions(data.role_permissions || {});
        setCustomPermissions(data.custom_permissions || {});
        setEffectivePermissions(data.effective_permissions || {});
      } else if (response.status === 403) {
        toast.error('No tienes permisos para ver esta información');
      }
    } catch (error) {
      console.error('Error loading permissions:', error);
      toast.error('Error al cargar permisos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePermissions = async () => {
    try {
      setIsSaving(true);
      const response = await fetch(`${getApiUrl()}/api/users/${user.id}/custom-permissions`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ custom_permissions: customPermissions })
      });

      if (response.ok) {
        toast.success('Permisos actualizados exitosamente');
        loadPermissions(); // Recargar permisos efectivos
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Error al guardar permisos');
      }
    } catch (error) {
      toast.error('Error al guardar permisos');
    } finally {
      setIsSaving(false);
    }
  };

  const updatePermission = (module: string, key: string, value: any) => {
    setCustomPermissions(prev => ({
      ...prev,
      [module]: {
        ...(prev[module as keyof Permissions] || {}),
        [key]: value
      }
    }));
  };

  const ScopeSelector = ({ module, label }: { module: string; label: string }) => {
    const currentValue = customPermissions[module as keyof Permissions]?.view_scope || 
                        rolePermissions[module as keyof Permissions]?.view_scope || 
                        'none';
    
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">{label}</Label>
        <RadioGroup
          value={currentValue}
          onValueChange={(value) => updatePermission(module, 'view_scope', value)}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="none" id={`${module}-none`} />
            <Label htmlFor={`${module}-none`} className="text-sm font-normal">Ninguno</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="own" id={`${module}-own`} />
            <Label htmlFor={`${module}-own`} className="text-sm font-normal">Propios</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="team" id={`${module}-team`} />
            <Label htmlFor={`${module}-team`} className="text-sm font-normal">Equipo</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="all" id={`${module}-all`} />
            <Label htmlFor={`${module}-all`} className="text-sm font-normal">Todos</Label>
          </div>
        </RadioGroup>
      </div>
    );
  };

  const PermissionCheckbox = ({ 
    module, 
    key, 
    label 
  }: { 
    module: string; 
    key: string; 
    label: string; 
  }) => {
    const customValue = customPermissions[module as keyof Permissions]?.[key as any];
    const roleValue = rolePermissions[module as keyof Permissions]?.[key as any];
    const isChecked = customValue !== undefined ? customValue : roleValue || false;
    const isCustom = customValue !== undefined;
    
    return (
      <div className="flex items-center space-x-2">
        <Checkbox
          id={`${module}-${key}`}
          checked={isChecked}
          onCheckedChange={(checked) => updatePermission(module, key, checked)}
        />
        <Label htmlFor={`${module}-${key}`} className="text-sm font-normal flex items-center gap-2">
          {label}
          {isCustom && <Badge variant="secondary" className="text-xs">Custom</Badge>}
        </Label>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2">Cargando permisos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-h-[600px] overflow-y-auto p-4">
      {/* Información */}
      <Alert className="bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>Permisos Personalizados:</strong> Los cambios aquí sobrescriben los permisos del rol.
          Si no modificas un permiso, se usará el del rol por defecto.
        </AlertDescription>
      </Alert>

      {/* Rol Base */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Rol Base: {user.rol_nombre || 'Sin rol'}</p>
              <p className="text-xs text-muted-foreground">Los permisos base vienen del rol asignado</p>
            </div>
            <Shield className="h-8 w-8 text-primary" />
          </div>
        </CardContent>
      </Card>

      {/* Candidatos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5" />
            Candidatos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScopeSelector module="candidates" label="Ver Candidatos:" />
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="candidates" key="create" label="Crear" />
            <PermissionCheckbox module="candidates" key="upload_excel" label="Subir Excel" />
            <PermissionCheckbox module="candidates" key="export" label="Exportar" />
          </div>
        </CardContent>
      </Card>

      {/* Vacantes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Briefcase className="h-5 w-5" />
            Vacantes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScopeSelector module="vacancies" label="Ver Vacantes:" />
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="vacancies" key="create" label="Crear" />
            <PermissionCheckbox module="vacancies" key="close" label="Cerrar" />
          </div>
        </CardContent>
      </Card>

      {/* Clientes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Building className="h-5 w-5" />
            Clientes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScopeSelector module="clients" label="Ver Clientes:" />
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="clients" key="create" label="Crear" />
            <PermissionCheckbox module="clients" key="view_financial" label="Ver Datos Financieros" />
          </div>
        </CardContent>
      </Card>

      {/* Postulaciones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5" />
            Postulaciones
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScopeSelector module="applications" label="Ver Postulaciones:" />
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="applications" key="create" label="Crear" />
          </div>
        </CardContent>
      </Card>

      {/* Entrevistas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5" />
            Entrevistas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScopeSelector module="interviews" label="Ver Entrevistas:" />
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="interviews" key="create" label="Agendar" />
          </div>
        </CardContent>
      </Card>

      {/* Dashboard y Reportes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart className="h-5 w-5" />
            Dashboard y Reportes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScopeSelector module="dashboard" label="Ver Dashboard:" />
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="dashboard" key="view_financial" label="Ver Datos Financieros" />
            <PermissionCheckbox module="reports" key="export" label="Exportar Reportes" />
          </div>
        </CardContent>
      </Card>

      {/* Gestión de Usuarios */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5" />
            Gestión de Usuarios
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScopeSelector module="users" label="Ver Usuarios:" />
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="users" key="create" label="Crear Usuarios" />
            <PermissionCheckbox module="users" key="assign_resources" label="Asignar Recursos" />
            <PermissionCheckbox module="users" key="delete" label="Eliminar Usuarios" />
          </div>
        </CardContent>
      </Card>

      {/* Tags y Plantillas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Tag className="h-5 w-5" />
            Tags y Plantillas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="tags" key="create" label="Crear Tags" />
            <PermissionCheckbox module="tags" key="delete" label="Eliminar Tags" />
            <PermissionCheckbox module="templates" key="create" label="Crear Plantillas" />
            <PermissionCheckbox module="templates" key="delete" label="Eliminar Plantillas" />
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="h-5 w-5" />
            WhatsApp
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <PermissionCheckbox module="whatsapp" key="view_conversations" label="Ver Conversaciones" />
            <PermissionCheckbox module="whatsapp" key="send_messages" label="Enviar Mensajes" />
            <PermissionCheckbox module="whatsapp" key="manage_config" label="Configurar" />
            <PermissionCheckbox module="whatsapp" key="manage_templates" label="Gestionar Plantillas" />
          </div>
        </CardContent>
      </Card>

      {/* Botón Guardar */}
      <div className="sticky bottom-0 bg-background pt-4 border-t">
        <Button 
          onClick={handleSavePermissions} 
          disabled={isSaving}
          className="w-full"
          size="lg"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Guardar Permisos Personalizados
            </>
          )}
        </Button>
      </div>

      {/* Resumen de cambios */}
      {Object.keys(customPermissions).length > 0 && (
        <Alert className="bg-yellow-50 border-yellow-200">
          <Info className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            Has realizado {Object.keys(customPermissions).length} personalización(es) de permisos.
            Estos sobrescriben los permisos del rol base.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}


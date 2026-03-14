// 🔐 Editor Completo de Permisos Personalizados por Usuario
// Muestra TODAS las pestañas del CRM con TODAS las opciones granulares

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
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
  Settings,
  Loader2,
  Info,
  Save,
  RotateCcw,
  Eye,
  Edit,
  Trash2,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface ComprehensivePermissionsEditorProps {
  userId: number;
  userRole: string;
  onSave?: () => void;
}

interface PermissionsStructure {
  [key: string]: any;
}

// 🔍 ANÁLISIS: Definir todas las pestañas y sus configuraciones posibles
const TAB_CONFIGURATIONS = {
  candidates: {
    icon: Users,
    label: 'Candidatos',
    hasScope: true,
    hasActions: true,
    hasUI: true,
    hasRedactFields: true,
    uiOptions: {
      candidate_modal_tabs: ['summary', 'experience', 'applications', 'conversations', 'edit', 'timeline'],
      redactFields: ['email', 'telefono', 'direccion']
    },
    actions: ['create', 'apply', 'write', 'full', 'upload_excel', 'export']
  },
  vacancies: {
    icon: Briefcase,
    label: 'Vacantes',
    hasScope: true,
    hasActions: true,
    hasUI: true,
    uiOptions: {
      hide_client_info: true,
      hide_stats: true,
      hide_applications_tab: true,
      applications_scope: ['own', 'team', 'all']
    },
    actions: ['create', 'write', 'full', 'close']
  },
  clients: {
    icon: Building,
    label: 'Clientes',
    hasScope: true,
    hasActions: true,
    hasRedactFields: true,
    redactFields: ['empresa', 'telefono', 'direccion', 'email'],
    actions: ['create', 'write', 'full', 'view_financial']
  },
  applications: {
    icon: FileText,
    label: 'Postulaciones',
    hasScope: true,
    hasActions: true,
    actions: ['create', 'write', 'full']
  },
  interviews: {
    icon: Calendar,
    label: 'Entrevistas',
    hasScope: true,
    hasActions: true,
    actions: ['create', 'write']
  },
  hired: {
    icon: UserCheck,
    label: 'Contratados',
    hasScope: true,
    hasActions: true,
    actions: ['create', 'write', 'full', 'register_payment', 'delete']
  },
  dashboard: {
    icon: BarChart,
    label: 'Dashboard',
    hasScope: false,
    hasActions: false,
    hasUI: false,
    specialOptions: ['view_financial']
  },
  analytics: {
    icon: BarChart,
    label: 'Analytics',
    hasScope: false,
    hasActions: false
  },
  conversations: {
    icon: MessageSquare,
    label: 'Conversaciones',
    hasScope: false,
    hasActions: false
  },
  email: {
    icon: Mail,
    label: 'Email',
    hasScope: false,
    hasActions: false
  },
  calendar: {
    icon: Calendar,
    label: 'Calendario',
    hasScope: false,
    hasActions: false
  },
  users: {
    icon: Users,
    label: 'Usuarios',
    hasScope: false,
    hasActions: true,
    actions: ['create', 'manage', 'assign_resources', 'delete']
  },
  settings: {
    icon: Settings,
    label: 'Configuración',
    hasScope: false,
    hasActions: false
  }
};

export function ComprehensivePermissionsEditor({
  userId,
  userRole,
  onSave
}: ComprehensivePermissionsEditorProps) {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [rolePermissions, setRolePermissions] = useState<PermissionsStructure>({});
  const [customPermissions, setCustomPermissions] = useState<PermissionsStructure>({});
  const [effectivePermissions, setEffectivePermissions] = useState<PermissionsStructure>({});

  // 🔍 ANÁLISIS: Cargar permisos al montar el componente
  useEffect(() => {
    if (userId) {
      loadPermissions();
    }
  }, [userId]);

  const loadPermissions = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${getApiUrl()}/api/users/${userId}/custom-permissions`, {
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
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Error al cargar permisos');
      }
    } catch (error) {
      console.error('Error loading permissions:', error);
      toast.error('Error al cargar permisos');
    } finally {
      setIsLoading(false);
    }
  };

  // 🔍 ANÁLISIS: Función para actualizar un permiso específico
  const updatePermission = (module: string, key: string, value: any) => {
    setCustomPermissions((prev: PermissionsStructure) => {
      const newPerms = { ...prev };
      if (!newPerms[module]) {
        newPerms[module] = {};
      }
      newPerms[module] = {
        ...newPerms[module],
        [key]: value
      };
      return newPerms;
    });
  };

  // 🔍 ANÁLISIS: Función para actualizar objeto anidado (como ui o actions)
  const updateNestedPermission = (module: string, parentKey: string, childKey: string, value: any) => {
    setCustomPermissions((prev: PermissionsStructure) => {
      const newPerms = { ...prev };
      if (!newPerms[module]) {
        newPerms[module] = {};
      }
      if (!newPerms[module][parentKey]) {
        newPerms[module][parentKey] = {};
      }
      newPerms[module][parentKey] = {
        ...newPerms[module][parentKey],
        [childKey]: value
      };
      return newPerms;
    });
  };

  // 🔍 ANÁLISIS: Función para obtener el valor de un permiso (custom > role > default)
  const getPermissionValue = (module: string, key: string, defaultValue: any = false): any => {
    if (customPermissions[module]?.[key] !== undefined) {
      return customPermissions[module][key];
    }
    if (rolePermissions[module]?.[key] !== undefined) {
      return rolePermissions[module][key];
    }
    return defaultValue;
  };

  // 🔍 ANÁLISIS: Verificar si un permiso es personalizado (override)
  const isCustomPermission = (module: string, key: string): boolean => {
    return customPermissions[module]?.[key] !== undefined;
  };

  // 🔍 ANÁLISIS: Guardar permisos personalizados
  const handleSavePermissions = async () => {
    setIsSaving(true);
    try {
      console.log('💾 Guardando permisos personalizados...', { userId, permCount: Object.keys(customPermissions).length });
      
      const response = await fetch(`${getApiUrl()}/api/users/${userId}/custom-permissions`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ custom_permissions: customPermissions })
      });

      if (response.ok) {
        toast.success('Permisos personalizados guardados exitosamente');
        console.log('✅ Permisos guardados correctamente, recargando...');
        
        // Esperar un momento para asegurar que el backend procesa el cambio
        await new Promise(resolve => setTimeout(resolve, 500));
        
        await loadPermissions(); // Recargar para ver cambios
        
        if (onSave) {
          await onSave(); // Asegurar que onSave sea async
        }
      } else {
        const errorData = await response.json();
        console.error('❌ Error al guardar permisos:', errorData);
        toast.error(errorData.error || 'Error al guardar permisos');
      }
    } catch (error) {
      console.error('❌ Error saving permissions:', error);
      toast.error('Error al guardar permisos');
    } finally {
      setIsSaving(false);
    }
  };

  // 🔍 ANÁLISIS: Restablecer todos los permisos personalizados (volver al rol)
  const handleResetToRole = () => {
    if (!confirm('¿Estás seguro de restablecer todos los permisos personalizados a los del rol base?')) {
      return;
    }
    setCustomPermissions({});
    toast.info('Permisos restablecidos. Haz clic en "Guardar" para aplicar los cambios.');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2">Cargando permisos...</span>
      </div>
    );
  }

  // 🔍 ANÁLISIS: Verificación de que el componente se está cargando
  console.log('🔐 ComprehensivePermissionsEditor renderizado', { userId, userRole, hasCustomPerms: Object.keys(customPermissions).length > 0 });

  return (
    <div className="space-y-6">
      {/* Información inicial */}
      <Alert className="bg-amber-50 border-amber-200">
        <Info className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <strong>Permisos Personalizados:</strong> Estos permisos sobrescriben los del rol base ({userRole}).
          Si no modificas un permiso, se usará el del rol por defecto.
        </AlertDescription>
      </Alert>

      {/* Indicador de permisos personalizados */}
      {Object.keys(customPermissions).length > 0 && (
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            Tienes {Object.keys(customPermissions).length} módulo(s) con permisos personalizados.
          </AlertDescription>
        </Alert>
      )}

      {/* Acordeón con todas las pestañas */}
      <Accordion type="multiple" className="w-full" defaultValue={['candidates', 'vacancies']}>
        {Object.entries(TAB_CONFIGURATIONS).map(([tabKey, config]) => {
          const Icon = config.icon;
          const hasAccess = getPermissionValue(tabKey, 'access', false);
          const isCustomAccess = isCustomPermission(tabKey, 'access');

          return (
            <AccordionItem key={tabKey} value={tabKey} className="border rounded-lg mb-2">
              <AccordionTrigger className="px-4 hover:no-underline">
                <div className="flex items-center gap-3 w-full">
                  <Icon className="w-5 h-5 text-primary" />
                  <span className="font-semibold flex-1 text-left">{config.label}</span>
                  <div className="flex items-center gap-2">
                    {hasAccess ? (
                      <Badge variant="default" className="bg-green-500">Acceso</Badge>
                    ) : (
                      <Badge variant="secondary">Sin Acceso</Badge>
                    )}
                    {isCustomAccess && (
                      <Badge variant="outline" className="bg-yellow-100">Personalizado</Badge>
                    )}
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <TabPermissionEditor
                  tabKey={tabKey}
                  config={config}
                  rolePermissions={rolePermissions}
                  customPermissions={customPermissions}
                  updatePermission={updatePermission}
                  updateNestedPermission={updateNestedPermission}
                  getPermissionValue={getPermissionValue}
                  isCustomPermission={isCustomPermission}
                />
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {/* Botones de acción */}
      <div className="flex gap-3 pt-4 border-t">
        <Button
          variant="outline"
          onClick={handleResetToRole}
          className="flex-1"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Restablecer a Permisos del Rol
        </Button>
        <Button
          onClick={handleSavePermissions}
          disabled={isSaving}
          className="flex-1"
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
    </div>
  );
}

// 🔍 ANÁLISIS: Componente para editar permisos de una pestaña específica
interface TabPermissionEditorProps {
  tabKey: string;
  config: any;
  rolePermissions: PermissionsStructure;
  customPermissions: PermissionsStructure;
  updatePermission: (module: string, key: string, value: any) => void;
  updateNestedPermission: (module: string, parentKey: string, childKey: string, value: any) => void;
  getPermissionValue: (module: string, key: string, defaultValue?: any) => any;
  isCustomPermission: (module: string, key: string) => boolean;
}

function TabPermissionEditor({
  tabKey,
  config,
  rolePermissions,
  customPermissions,
  updatePermission,
  updateNestedPermission,
  getPermissionValue,
  isCustomPermission
}: TabPermissionEditorProps) {
  const hasAccess = getPermissionValue(tabKey, 'access', false);
  const scope = getPermissionValue(tabKey, 'scope', 'none');

  return (
    <div className="space-y-4 pt-2">
      {/* Acceso a la pestaña */}
      <div className="flex items-center space-x-2 p-3 bg-muted rounded-lg">
        <Checkbox
          id={`${tabKey}-access`}
          checked={hasAccess}
          onCheckedChange={(checked) => updatePermission(tabKey, 'access', checked)}
        />
        <Label htmlFor={`${tabKey}-access`} className="text-sm font-medium flex items-center gap-2">
          Tiene acceso a esta pestaña
          {isCustomPermission(tabKey, 'access') && (
            <Badge variant="secondary" className="text-xs">Personalizado</Badge>
          )}
        </Label>
      </div>

      {!hasAccess && (
        <Alert className="bg-gray-50 border-gray-200">
          <Info className="h-4 w-4 text-gray-600" />
          <AlertDescription className="text-gray-700 text-sm">
            Sin acceso: Esta pestaña no será visible para el usuario.
          </AlertDescription>
        </Alert>
      )}

      {hasAccess && (
        <>
          {/* Scope (Alcance de visualización) */}
          {config.hasScope && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">¿Qué puede ver?</Label>
              <Select
                value={scope}
                onValueChange={(value) => updatePermission(tabKey, 'scope', value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">🚫 Ninguno</SelectItem>
                  <SelectItem value="own">👤 Solo Propios</SelectItem>
                  <SelectItem value="team">👥 Del Equipo</SelectItem>
                  <SelectItem value="all">🌐 Todos</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {scope === 'own' && 'Solo verá recursos que él creó o le fueron asignados'}
                {scope === 'team' && 'Verá recursos de su equipo y los propios'}
                {scope === 'all' && 'Verá todos los recursos del tenant'}
                {scope === 'none' && 'No podrá ver ningún recurso'}
              </p>
            </div>
          )}

          <Separator />

          {/* Acciones */}
          {config.hasActions && config.actions && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">Acciones permitidas:</Label>
              <div className="grid grid-cols-2 gap-3">
                {config.actions.map((action: string) => {
                  const actionLabels: { [key: string]: string } = {
                    create: 'Crear nuevos',
                    apply: 'Postular candidatos',
                    write: 'Editar',
                    full: 'Control total',
                    upload_excel: 'Subir Excel',
                    export: 'Exportar',
                    close: 'Cerrar vacantes',
                    view_financial: 'Ver datos financieros',
                    register_payment: 'Registrar pagos',
                    delete: 'Eliminar',
                    manage: 'Gestionar',
                    assign_resources: 'Asignar recursos'
                  };

                  const actionValue = getPermissionValue(tabKey, action, false);
                  const isCustom = isCustomPermission(tabKey, action);

                  return (
                    <div key={action} className="flex items-center space-x-2">
                      <Checkbox
                        id={`${tabKey}-${action}`}
                        checked={actionValue}
                        onCheckedChange={(checked) => updatePermission(tabKey, action, checked)}
                      />
                      <Label
                        htmlFor={`${tabKey}-${action}`}
                        className="text-sm font-normal flex items-center gap-2 flex-1"
                      >
                        {actionLabels[action] || action}
                        {isCustom && (
                          <Badge variant="secondary" className="text-xs ml-auto">Custom</Badge>
                        )}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Configuraciones especiales de UI */}
          {config.hasUI && tabKey === 'candidates' && (
            <>
              <Separator />
              <div className="space-y-3">
                <Label className="text-sm font-medium">Tabs del Modal de Candidatos:</Label>
                <p className="text-xs text-muted-foreground">
                  Selecciona qué tabs del modal de perfil de candidato serán visibles:
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {config.uiOptions?.candidate_modal_tabs?.map((tab: string) => {
                    const tabLabels: { [key: string]: string } = {
                      summary: 'Resumen',
                      experience: 'Experiencia',
                      applications: 'Aplicaciones',
                      conversations: 'Conversaciones',
                      edit: 'Editar',
                      timeline: 'Timeline'
                    };

                    const tabValue = getPermissionValue(tabKey, 'ui', {});
                    const modalTabs = tabValue?.candidate_modal_tabs || {};
                    const customTabValue = customPermissions[tabKey]?.ui?.candidate_modal_tabs?.[tab];
                    const isVisible = customTabValue !== undefined
                      ? customTabValue
                      : (modalTabs[tab] !== undefined ? modalTabs[tab] : (rolePermissions[tabKey]?.ui?.candidate_modal_tabs?.[tab] || true));

                    return (
                      <div key={tab} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${tabKey}-tab-${tab}`}
                          checked={isVisible}
                          onCheckedChange={(checked) =>
                            updateNestedPermission(tabKey, 'ui', 'candidate_modal_tabs', {
                              ...(customPermissions[tabKey]?.ui?.candidate_modal_tabs || rolePermissions[tabKey]?.ui?.candidate_modal_tabs || {}),
                              [tab]: checked
                            })
                          }
                        />
                        <Label htmlFor={`${tabKey}-tab-${tab}`} className="text-sm font-normal">
                          {tabLabels[tab] || tab}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Campos a ocultar */}
              {config.hasRedactFields && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Campos a Ocultar/Anonimizar:</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {config.uiOptions?.redactFields?.map((field: string) => {
                        const redactFields = getPermissionValue(tabKey, 'redact_fields', []);
                        const isHidden = Array.isArray(redactFields) && redactFields.includes(field);

                        return (
                          <div key={field} className="flex items-center space-x-2">
                            <Checkbox
                              id={`${tabKey}-hide-${field}`}
                              checked={isHidden}
                              onCheckedChange={(checked) => {
                                const currentFields = Array.isArray(redactFields) ? [...redactFields] : [];
                                if (checked) {
                                  if (!currentFields.includes(field)) {
                                    currentFields.push(field);
                                  }
                                } else {
                                  const index = currentFields.indexOf(field);
                                  if (index > -1) {
                                    currentFields.splice(index, 1);
                                  }
                                }
                                updatePermission(tabKey, 'redact_fields', currentFields);
                              }}
                            />
                            <Label htmlFor={`${tabKey}-hide-${field}`} className="text-sm font-normal capitalize">
                              {field}
                            </Label>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Configuraciones UI para Vacantes */}
          {config.hasUI && tabKey === 'vacancies' && (
            <>
              <Separator />
              <div className="space-y-3">
                <Label className="text-sm font-medium">Opciones de Visualización:</Label>
                <div className="space-y-2">
                  {config.uiOptions?.hide_client_info && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${tabKey}-hide-client-info`}
                        checked={getPermissionValue(tabKey, 'ui', {})?.hide_client_info || false}
                        onCheckedChange={(checked) =>
                          updateNestedPermission(tabKey, 'ui', 'hide_client_info', checked)
                        }
                      />
                      <Label htmlFor={`${tabKey}-hide-client-info`} className="text-sm font-normal">
                        Ocultar información del cliente
                      </Label>
                    </div>
                  )}
                  {config.uiOptions?.hide_stats && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${tabKey}-hide-stats`}
                        checked={getPermissionValue(tabKey, 'ui', {})?.hide_stats || false}
                        onCheckedChange={(checked) =>
                          updateNestedPermission(tabKey, 'ui', 'hide_stats', checked)
                        }
                      />
                      <Label htmlFor={`${tabKey}-hide-stats`} className="text-sm font-normal">
                        Ocultar estadísticas
                      </Label>
                    </div>
                  )}
                  {config.uiOptions?.hide_applications_tab && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`${tabKey}-hide-applications-tab`}
                        checked={getPermissionValue(tabKey, 'ui', {})?.hide_applications_tab || false}
                        onCheckedChange={(checked) =>
                          updateNestedPermission(tabKey, 'ui', 'hide_applications_tab', checked)
                        }
                      />
                      <Label htmlFor={`${tabKey}-hide-applications-tab`} className="text-sm font-normal">
                        Ocultar tab de aplicaciones
                      </Label>
                    </div>
                  )}
                  {config.uiOptions?.applications_scope && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Scope de Aplicaciones:</Label>
                      <Select
                        value={getPermissionValue(tabKey, 'ui', {})?.applications_scope || 'own'}
                        onValueChange={(value) =>
                          updateNestedPermission(tabKey, 'ui', 'applications_scope', value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="own">Solo propias</SelectItem>
                          <SelectItem value="team">Del equipo</SelectItem>
                          <SelectItem value="all">Todas del tenant</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Campos a ocultar para Clientes */}
          {config.hasRedactFields && tabKey === 'clients' && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="text-sm font-medium">Campos a Ocultar/Anonimizar:</Label>
                <div className="grid grid-cols-2 gap-2">
                  {config.redactFields?.map((field: string) => {
                    const redactFields = getPermissionValue(tabKey, 'redact_fields', []);
                    const isHidden = Array.isArray(redactFields) && redactFields.includes(field);

                    return (
                      <div key={field} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${tabKey}-hide-${field}`}
                          checked={isHidden}
                          onCheckedChange={(checked) => {
                            const currentFields = Array.isArray(redactFields) ? [...redactFields] : [];
                            if (checked) {
                              if (!currentFields.includes(field)) {
                                currentFields.push(field);
                              }
                            } else {
                              const index = currentFields.indexOf(field);
                              if (index > -1) {
                                currentFields.splice(index, 1);
                              }
                            }
                            updatePermission(tabKey, 'redact_fields', currentFields);
                          }}
                        />
                        <Label htmlFor={`${tabKey}-hide-${field}`} className="text-sm font-normal capitalize">
                          {field}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Opciones especiales para Dashboard */}
          {tabKey === 'dashboard' && config.specialOptions && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="text-sm font-medium">Opciones del Dashboard:</Label>
                {config.specialOptions.map((option: string) => {
                  const optionValue = getPermissionValue(tabKey, option, false);
                  return (
                    <div key={option} className="flex items-center space-x-2">
                      <Checkbox
                        id={`${tabKey}-${option}`}
                        checked={optionValue}
                        onCheckedChange={(checked) => updatePermission(tabKey, option, checked)}
                      />
                      <Label htmlFor={`${tabKey}-${option}`} className="text-sm font-normal">
                        Ver datos financieros
                      </Label>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}


// 🔐 Modal Unificado de Gestión de Usuario
// Combina: Info + Equipo + Asignaciones + Permisos
// UI intuitiva y moderna

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Shield,
  Users,
  Briefcase,
  Building,
  Link2,
  Info,
  Save,
  UserPlus,
  TrendingUp,
  Mail,
  Phone,
  Calendar,
  Activity,
  Trash2,
  Eye,
  Edit,
  CheckCircle,
  Crown,
  UserCog,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { ComprehensivePermissionsEditor } from '@/components/permissions/ComprehensivePermissionsEditor';

interface UnifiedUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  currentUserRole: string;
  onUserUpdated?: () => void;
}

export function UnifiedUserModal({ 
  isOpen, 
  onClose, 
  user, 
  currentUserRole: propCurrentUserRole,
  onUserUpdated
}: UnifiedUserModalProps) {
  const { token, user: authUser, isAdmin: authIsAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('info');
  const [isLoading, setIsLoading] = useState(false);
  
  // Estado para equipo
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  
  // Estado para asignaciones
  const [assignments, setAssignments] = useState<any[]>([]);
  const [resourceType, setResourceType] = useState('vacancy');
  const [selectedResource, setSelectedResource] = useState('');
  const [accessLevel, setAccessLevel] = useState('write');
  const [availableResources, setAvailableResources] = useState<any[]>([]);
  
  // 🔍 ANÁLISIS: Estados de permisos removidos - ahora ComprehensivePermissionsEditor los maneja internamente
  
  // 🔍 CORRECCIÓN: Obtener rol del usuario actual desde AuthContext
  const currentUserRole = propCurrentUserRole || (authUser as any)?.rol || (authUser as any)?.role || '';
  const isAdmin = authIsAdmin() || currentUserRole?.toLowerCase() === 'administrador';
  const isSupervisor = currentUserRole?.toLowerCase() === 'supervisor';
  const userIsSupervisor = user?.rol_nombre?.toLowerCase() === 'supervisor';

  // 🔍 DEBUG: Verificar isAdmin cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      console.log('🔐 UnifiedUserModal abierto', { 
        propCurrentUserRole,
        currentUserRole, 
        authUserRole: (authUser as any)?.rol || (authUser as any)?.role,
        isAdmin, 
        authIsAdmin: authIsAdmin(),
        userId: user?.id,
        userRole: user?.rol_nombre 
      });
    }
  }, [isOpen, isAdmin, currentUserRole, propCurrentUserRole, authUser, user]);

  useEffect(() => {
    if (isOpen && user) {
      loadAllData();
    }
  }, [isOpen, user]);

  const loadAllData = async () => {
    await Promise.all([
      loadTeamMembers(),
      loadAssignments(),
      // 🔍 ANÁLISIS: loadPermissions removido - ComprehensivePermissionsEditor carga sus propios datos
      loadAvailableUsers(),
      loadAvailableResources()
    ]);
  };

  const loadTeamMembers = async () => {
    if (!userIsSupervisor && !isAdmin) return;
    
    try {
      const response = await fetch(`${getApiUrl()}/api/teams/my-team?supervisor_id=${user.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTeamMembers(data.team_members || []);
      }
    } catch (error) {
      console.error('Error loading team:', error);
    }
  };

  const loadAssignments = async () => {
    try {
      const response = await fetch(`${getApiUrl()}/api/users/${user.id}/assignments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAssignments(data.assignments || []);
      }
    } catch (error) {
      console.error('Error loading assignments:', error);
    }
  };

  // 🔍 ANÁLISIS: loadPermissions removido - ComprehensivePermissionsEditor carga sus propios datos

  const loadAvailableUsers = async () => {
    if (!isAdmin) return;
    
    try {
      const response = await fetch(`${getApiUrl()}/api/teams/available-members`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableUsers(data.users || []);
      }
    } catch (error) {
      console.error('Error loading available users:', error);
    }
  };

  const loadAvailableResources = async () => {
    try {
      let endpoint = '';
      if (resourceType === 'vacancy') endpoint = '/api/vacancies';
      else if (resourceType === 'client') endpoint = '/api/clients';
      else if (resourceType === 'candidate') endpoint = '/api/candidates';

      const response = await fetch(`${getApiUrl()}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const resources = Array.isArray(data) ? data : (data.data || []);
        setAvailableResources(resources);
      }
    } catch (error) {
      console.error('Error loading resources:', error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAvailableResources();
    }
  }, [resourceType, isOpen]);

  // Función para cambiar rol del usuario
  const handleChangeRole = async (newRoleId: number) => {
    try {
      const response = await fetch(`${getApiUrl()}/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rol_id: newRoleId })
      });

      if (response.ok) {
        toast.success('Rol actualizado exitosamente');
        if (onUserUpdated) onUserUpdated();
      } else {
        toast.error('Error al actualizar rol');
      }
    } catch (error) {
      toast.error('Error al actualizar rol');
    }
  };

  // Función para agregar miembro al equipo
  const handleAddTeamMember = async (memberId: number) => {
    try {
      const response = await fetch(`${getApiUrl()}/api/teams/members`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          supervisor_id: user.id,
          team_member_id: memberId
        })
      });

      if (response.ok) {
        toast.success('Miembro agregado al equipo');
        loadTeamMembers();
        loadAvailableUsers();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al agregar miembro');
      }
    } catch (error) {
      toast.error('Error al agregar miembro');
    }
  };

  // Función para remover miembro del equipo
  const handleRemoveTeamMember = async (teamStructureId: number) => {
    if (!confirm('¿Remover este miembro del equipo?')) return;
    
    try {
      const response = await fetch(`${getApiUrl()}/api/teams/members/${teamStructureId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast.success('Miembro removido del equipo');
        loadTeamMembers();
        loadAvailableUsers();
      } else {
        toast.error('Error al remover miembro');
      }
    } catch (error) {
      toast.error('Error al remover miembro');
    }
  };

  // Función para asignar recurso
  const handleAssignResource = async () => {
    if (!selectedResource) {
      toast.error('Selecciona un recurso');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/users/${user.id}/assignments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resource_type: resourceType,
          resource_id: parseInt(selectedResource),
          access_level: accessLevel
        })
      });

      if (response.ok) {
        toast.success('Recurso asignado');
        setSelectedResource('');
        loadAssignments();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al asignar recurso');
      }
    } catch (error) {
      toast.error('Error al asignar recurso');
    } finally {
      setIsLoading(false);
    }
  };

  // Función para remover asignación
  const handleRemoveAssignment = async (assignmentId: number) => {
    if (!confirm('¿Remover esta asignación?')) return;

    try {
      const response = await fetch(`${getApiUrl()}/api/users/${user.id}/assignments/${assignmentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        toast.success('Asignación removida');
        loadAssignments();
      } else {
        toast.error('Error al remover asignación');
      }
    } catch (error) {
      toast.error('Error al remover asignación');
    }
  };

  // 🔍 ANÁLISIS: Estas funciones ya no se usan, el ComprehensivePermissionsEditor las maneja internamente

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user?.nombre}</h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="info" className="flex items-center gap-2">
              <UserCog className="w-4 h-4" />
              Información
            </TabsTrigger>
            
            {(isAdmin || (isSupervisor && userIsSupervisor)) && (
              <TabsTrigger value="team" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Equipo
              </TabsTrigger>
            )}
            
            {(isAdmin || isSupervisor) && (
              <TabsTrigger value="resources" className="flex items-center gap-2">
                <Link2 className="w-4 h-4" />
                Recursos
              </TabsTrigger>
            )}
            
            {/* Tab Permisos - Siempre visible pero solo funcional para Admin */}
            <TabsTrigger 
              value="permissions" 
              className={`flex items-center gap-2 ${!isAdmin ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Shield className="w-4 h-4" />
              Permisos
            </TabsTrigger>
            
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Actividad
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4">
            {/* TAB 1: INFORMACIÓN */}
            <TabsContent value="info" className="space-y-4 m-0">
              <div className="grid grid-cols-2 gap-6">
                {/* Info Personal */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Información Personal</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{user?.email}</span>
                    </div>
                    {user?.telefono && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{user?.telefono}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">
                        Registrado: {user?.fecha_creacion ? new Date(user.fecha_creacion).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Rol y Estado */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Rol y Estado</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Cambiar Rol - Solo Admin */}
                    {isAdmin && (
                      <div className="space-y-2">
                        <Label>Rol Actual</Label>
                        <Select 
                          value={user?.rol_id?.toString()} 
                          onValueChange={(value) => handleChangeRole(parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">
                              <div className="flex items-center gap-2">
                                <Crown className="w-4 h-4 text-red-500" />
                                Administrador
                              </div>
                            </SelectItem>
                            <SelectItem value="4">
                              <div className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-blue-500" />
                                Supervisor
                              </div>
                            </SelectItem>
                            <SelectItem value="2">
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-green-500" />
                                Reclutador
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Cambiar el rol actualiza los permisos base del usuario
                        </p>
                      </div>
                    )}

                    {!isAdmin && (
                      <div className="space-y-2">
                        <Label>Rol</Label>
                        <Badge className="bg-blue-100 text-blue-800 text-base px-3 py-1">
                          {user?.rol_nombre || 'Sin rol'}
                        </Badge>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <CheckCircle className={cn(
                        "w-4 h-4",
                        user?.activo ? "text-green-500" : "text-red-500"
                      )} />
                      <span className="text-sm">
                        Estado: {user?.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Ascender a Supervisor */}
              {isAdmin && user?.rol_nombre?.toLowerCase() === 'reclutador' && (
                <Alert className="bg-blue-50 border-blue-200">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <strong>Ascender a Supervisor:</strong> Este usuario puede gestionar un equipo
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => handleChangeRole(4)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Ascender a Supervisor
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            {/* TAB 2: EQUIPO (Solo para Supervisores) */}
            {(isAdmin || (isSupervisor && userIsSupervisor)) && (
              <TabsContent value="team" className="space-y-4 m-0">
                <Alert className="bg-blue-50 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    Los miembros del equipo comparten visibilidad de recursos según permisos configurados.
                  </AlertDescription>
                </Alert>

                {/* Agregar Miembro */}
                {isAdmin && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <UserPlus className="w-5 h-5" />
                        Agregar Miembro al Equipo
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-3">
                        <Select onValueChange={(value) => handleAddTeamMember(parseInt(value))}>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Seleccionar reclutador..." />
                          </SelectTrigger>
                          <SelectContent>
                            {availableUsers.map((u: any) => (
                              <SelectItem key={u.id} value={u.id.toString()}>
                                <div className="flex items-center gap-2">
                                  <Users className="w-4 h-4" />
                                  {u.nombre} - {u.email}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Lista de Miembros */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Miembros del Equipo ({teamMembers.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {teamMembers.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No hay miembros en el equipo
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {teamMembers.map((member: any) => (
                          <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <Users className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium">{member.nombre}</p>
                                <p className="text-xs text-muted-foreground">{member.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">{member.rol_nombre}</Badge>
                              {isAdmin && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveTeamMember(member.team_structure_id)}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {/* TAB 3: RECURSOS */}
            {(isAdmin || isSupervisor) && (
              <TabsContent value="resources" className="space-y-4 m-0">
                <Alert className="bg-blue-50 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    Asigna clientes, vacantes o candidatos específicos a este usuario con niveles de acceso personalizados.
                  </AlertDescription>
                </Alert>

                {/* Asignar Nuevo Recurso */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Asignar Nuevo Recurso</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label>Tipo de Recurso</Label>
                        <Select value={resourceType} onValueChange={setResourceType}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="vacancy">
                              <div className="flex items-center gap-2">
                                <Briefcase className="w-4 h-4" />
                                Vacantes
                              </div>
                            </SelectItem>
                            <SelectItem value="client">
                              <div className="flex items-center gap-2">
                                <Building className="w-4 h-4" />
                                Clientes
                              </div>
                            </SelectItem>
                            <SelectItem value="candidate">
                              <div className="flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                Candidatos
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Recurso Específico</Label>
                        <Select value={selectedResource} onValueChange={setSelectedResource}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar..." />
                          </SelectTrigger>
                          <SelectContent>
                            {availableResources.map((resource: any) => {
                              let name = '';
                              let id = '';
                              if (resourceType === 'vacancy') {
                                name = resource.cargo_solicitado || resource.title;
                                id = resource.id_vacante || resource.id;
                              } else if (resourceType === 'client') {
                                name = resource.empresa || resource.name;
                                id = resource.id_cliente || resource.id;
                              } else if (resourceType === 'candidate') {
                                name = resource.nombre_completo || resource.name;
                                id = resource.id_afiliado || resource.id;
                              }
                              
                              return (
                                <SelectItem key={id} value={id.toString()}>
                                  {name}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Nivel de Acceso</Label>
                        <Select value={accessLevel} onValueChange={setAccessLevel}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="read">
                              <div className="flex items-center gap-2">
                                <Eye className="w-4 h-4" />
                                Solo Ver
                              </div>
                            </SelectItem>
                            <SelectItem value="write">
                              <div className="flex items-center gap-2">
                                <Edit className="w-4 h-4" />
                                Ver y Editar
                              </div>
                            </SelectItem>
                            <SelectItem value="full">
                              <div className="flex items-center gap-2">
                                <Shield className="w-4 h-4" />
                                Control Total
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <Button 
                      onClick={handleAssignResource} 
                      disabled={isLoading || !selectedResource}
                      className="w-full mt-4"
                    >
                      <Link2 className="w-4 h-4 mr-2" />
                      Asignar Recurso
                    </Button>
                  </CardContent>
                </Card>

                {/* Lista de Asignaciones */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Recursos Asignados ({assignments.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {assignments.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No hay recursos asignados
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {assignments.map((assignment: any) => (
                          <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              {assignment.resource_type === 'vacancy' && <Briefcase className="w-5 h-5 text-blue-500" />}
                              {assignment.resource_type === 'client' && <Building className="w-5 h-5 text-green-500" />}
                              {assignment.resource_type === 'candidate' && <Users className="w-5 h-5 text-purple-500" />}
                              <div>
                                <p className="font-medium">{assignment.resource_name || `ID: ${assignment.resource_id}`}</p>
                                <p className="text-xs text-muted-foreground capitalize">
                                  {assignment.resource_type === 'vacancy' ? 'Vacante' : 
                                   assignment.resource_type === 'client' ? 'Cliente' : 'Candidato'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={
                                assignment.access_level === 'read' ? 'secondary' :
                                assignment.access_level === 'write' ? 'default' : 'destructive'
                              }>
                                {assignment.access_level === 'read' ? 'Solo Ver' :
                                 assignment.access_level === 'write' ? 'Ver y Editar' : 'Control Total'}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveAssignment(assignment.id)}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {/* TAB 4: PERMISOS COMPLETOS (Solo Admin) */}
            {isAdmin ? (
              <TabsContent value="permissions" className="space-y-4 m-0 max-h-[600px] overflow-y-auto">
                {/* 🔍 DEBUG: Mensaje visible para verificar que este tab se está renderizando */}
                <Alert className="bg-green-50 border-green-200 mb-4">
                  <Info className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800 text-xs">
                    🔐 EDITOR DE PERMISOS COMPLETO - Versión nueva cargada
                    <br />
                    isAdmin: {String(isAdmin)} | User ID: {user?.id || 'undefined'}
                  </AlertDescription>
                </Alert>
                
                {user?.id ? (
                  <ComprehensivePermissionsEditor
                    userId={user.id}
                    userRole={user?.rol_nombre || 'Sin rol'}
                    onSave={async () => {
                      // 🔍 CORRECCIÓN: El componente ya recarga sus datos internamente
                      console.log('✅ Permisos guardados, notificando al componente padre...');
                      if (onUserUpdated) {
                        await onUserUpdated(); // Notificar actualización al padre (debe ser async)
                      }
                    }}
                  />
                ) : (
                  <Alert className="bg-yellow-50 border-yellow-200">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    <AlertDescription className="text-yellow-800">
                      No se pudo cargar el editor de permisos. El usuario no tiene ID válido.
                      <br />
                      <span className="text-xs">User ID: {user?.id || 'undefined'}</span>
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>
            ) : (
              <TabsContent value="permissions" className="space-y-4 m-0">
                <Alert className="bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    No tienes permisos para ver esta sección. Solo los Administradores pueden gestionar permisos.
                    <br />
                    <span className="text-xs">Tu rol: {currentUserRole || 'No definido'} | isAdmin: {String(isAdmin)}</span>
                  </AlertDescription>
                </Alert>
              </TabsContent>
            )}

            {/* TAB 5: ACTIVIDAD */}
            <TabsContent value="activity" className="space-y-4 m-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Actividad Reciente</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[1, 2, 3].map((_, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 rounded-lg border">
                        <Activity className="w-4 h-4 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Creó una nueva postulación</p>
                          <p className="text-xs text-muted-foreground">hace 2 horas</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// 🔍 ANÁLISIS: PermissionCard removido - ahora se usa ComprehensivePermissionsEditor que es mucho más completo


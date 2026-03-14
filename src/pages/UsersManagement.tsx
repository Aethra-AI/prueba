import React from "react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  UserPlus, 
  Shield, 
  Settings, 
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  Building,
  Briefcase,
  Activity,
  Calendar,
  Mail,
  Phone,
  Key, // 🔐 Para asignar recursos
  Link2, // 🔐 Para asignar recursos
  UserCog, // 🔐 Para gestionar usuario
  BarChart // 🔐 MÓDULO 2
} from "lucide-react";
import { safeFormatDate } from "@/lib/date";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useUsers, useRoles, usePermissions, useRolePermissions, useCreateUser } from "@/hooks/useApiQueries";
import { useQueryClient } from '@tanstack/react-query';
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { UnifiedUserModal } from "@/components/modals/UnifiedUserModal"; // 🔐 Modal unificado
import { PermissionsDashboard } from "@/components/permissions/PermissionsDashboard"; // 🔐 MÓDULO 2
import { RoleCreationWizard } from "@/components/permissions/RoleCreationWizard"; // 🔐 MÓDULO 2
import { PermissionsAuditLog } from "@/components/permissions/PermissionsAuditLog"; // 🔐 MÓDULO 2
import { RoleTabPermissionsEditor } from "@/components/permissions/RoleTabPermissionsEditor"; // 🔐 Fase 5
import { UserCustomPermissionsEditor } from "@/components/permissions/UserCustomPermissionsEditor"; // 🔐 Fase 5
import { getApiUrl } from '../config/environment';

export default function UsersManagement() {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false); // 🔐 Modal unificado
  const [isRoleWizardOpen, setIsRoleWizardOpen] = useState(false); // 🔐 MÓDULO 2
  const [affiliateLink, setAffiliateLink] = useState<string | null>(null); // 🔗 Enlace de afiliado
  const [showAffiliateModal, setShowAffiliateModal] = useState(false); // 🔗 Modal de enlace
  const [isUpdating, setIsUpdating] = useState(false); // 🔐 Flag para prevenir cierre durante actualizaciones

  const { data: usersData, isLoading: usersLoading, error: usersError } = useUsers();
  const { data: rolesData, isLoading: rolesLoading } = useRoles();
  const { data: permissionsData, isLoading: permissionsLoading } = usePermissions();
  const { data: rolePermissionsData } = useRolePermissions(selectedRole?.id?.toString() || '');

  const users = usersData?.data || [];
  const roles = rolesData?.data || [];
  const permissions = permissionsData?.data || [];
  const rolePermissions = rolePermissionsData?.data?.permissions || [];
  
  // 🔐 Obtener permisos del usuario actual desde el AuthContext
  const { isAdmin: isAdminFn, isSupervisor: isSupervisorFn, isRecruiter: isRecruiterFn, canTab, user, refreshUser, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  
  // 🔒 CRÍTICO: Evaluar roles de forma consistente
  // Durante authLoading inicial, retornar null para evitar renderizados inconsistentes
  // Durante isUpdating, los roles ya están definidos y se mantienen estables
  const isAdmin = authLoading ? null : isAdminFn();
  const isSupervisor = authLoading ? null : isSupervisorFn();
  const isRecruiter = authLoading ? null : isRecruiterFn();
  const canManageUsers = authLoading ? false : canTab('users', 'manage');
  const currentUserRole = (user as any)?.rol || (user as any)?.role || '';
  
  // Si está cargando la autenticación inicial, mostrar loader
  if (authLoading || isAdmin === null) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando...</p>
          </div>
        </div>
      </Layout>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, duration: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const getRoleColor = (roleName: string) => {
    switch (roleName?.toLowerCase()) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'reclutador': return 'bg-blue-100 text-blue-800';
      case 'coordinador': return 'bg-green-100 text-green-800';
      case 'entrevistador': return 'bg-yellow-100 text-yellow-800';
      case 'analista': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  };

  // 🔗 Función para crear enlace de afiliado
  const handleCreateAffiliateLink = async (userId: number) => {
    try {
      const token = sessionStorage.getItem('auth_token');
      
      if (!token) {
        throw new Error('No hay token de autenticación. Por favor, inicia sesión nuevamente.');
      }

      const response = await fetch(`${getApiUrl()}/api/users/${userId}/affiliate-link`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        setAffiliateLink(data.url);
        setShowAffiliateModal(true);
      } else {
        alert('Error al crear el enlace de afiliado');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al crear el enlace de afiliado');
    }
  };

  // 🔗 Función para copiar enlace al portapapeles
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Enlace copiado al portapapeles');
  };

  return (
    <Layout>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="p-6 space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isRecruiter ? 'Mi Perfil' : 'Gestión de Usuarios'}
            </h1>
            <p className="text-muted-foreground">
              {isRecruiter ? 'Visualiza y edita tu información personal' : 
               isSupervisor ? 'Gestiona tu equipo de trabajo' : 
               'Administra usuarios, roles y permisos del sistema'}
            </p>
          </div>
          <div className="flex gap-3">
            {/* 🔐 NUEVO: Solo Admin puede crear usuarios */}
            {canManageUsers && (
            <Dialog open={isCreateUserOpen} onOpenChange={setIsCreateUserOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-primary shadow-md hover:shadow-lg">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Nuevo Usuario
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                </DialogHeader>
                <CreateUserForm 
                  onClose={() => setIsCreateUserOpen(false)}
                  setIsUpdating={setIsUpdating}
                />
              </DialogContent>
            </Dialog>
            )}
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div variants={itemVariants}>
          <Tabs defaultValue="users" className="w-full">
            {/* 🔐 NUEVO: Ocultar tabs de Roles y Permisos si es Reclutador */}
            <TabsList className={cn(
              "grid w-full",
              isRecruiter ? "grid-cols-1" : isAdmin ? "grid-cols-5" : "grid-cols-3"
            )}>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                {isRecruiter ? 'Mi Perfil' : 'Usuarios'}
              </TabsTrigger>
              {!isRecruiter && (
                <>
              <TabsTrigger value="roles" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Roles
              </TabsTrigger>
              <TabsTrigger value="permissions" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Permisos
              </TabsTrigger>
              {/* 🔐 MÓDULO 2: Tabs adicionales solo para Admin */}
              {isAdmin && (
                <>
                  <TabsTrigger value="dashboard" className="flex items-center gap-2">
                    <BarChart className="w-4 h-4" />
                    Dashboard
                  </TabsTrigger>
                  <TabsTrigger value="audit" className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Auditoría
                  </TabsTrigger>
                  <TabsTrigger value="advanced" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Permisos Avanzado
                  </TabsTrigger>
                </>
              )}
                </>
              )}
            </TabsList>

            {/* Tab Usuarios */}
            <TabsContent value="users" className="space-y-6">
              {/* 🔐 NUEVO: Mensaje informativo según rol */}
              {!usersLoading && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">
                          {isAdmin && 'Vista de Administrador: Puedes ver y gestionar todos los usuarios del sistema'}
                          {isSupervisor && 'Vista de Supervisor: Puedes ver y gestionar a los miembros de tu equipo'}
                          {isRecruiter && 'Vista de Reclutador: Estás viendo tu propio perfil'}
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          {isAdmin && `Total de usuarios: ${users.length}`}
                          {isSupervisor && `Miembros de tu equipo: ${users.length - 1} + Tú`}
                          {isRecruiter && 'Solo puedes editar tu información personal'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {usersLoading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, index) => (
                    <Card key={index}>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <Skeleton className="w-12 h-12 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-3/4" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : usersError ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 text-destructive">
                      <AlertCircle className="w-5 h-5" />
                      <p>Error al cargar los usuarios</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {users.map((user: any, index: number) => (
                    <motion.div
                      key={user.id}
                      variants={itemVariants}
                      transition={{ delay: index * 0.1 }}
                      className="h-full"
                    >
                      <Card className="hover:shadow-lg transition-shadow flex flex-col h-full overflow-hidden group">
                        <CardContent className="p-6 flex flex-col flex-1">
                          <div className="flex items-center justify-between mb-4 gap-2">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <Users className="w-6 h-6 text-primary" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-foreground truncate">
                                  {user.nombre || user.username}
                                </h3>
                                <p className="text-sm text-muted-foreground truncate">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                            <div className="flex-shrink-0">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {/* Gestionar Usuario - Abre modal unificado */}
                                <DropdownMenuItem onClick={() => {
                                  setSelectedUser(user);
                                  setIsUserModalOpen(true);
                                }}>
                                  <UserCog className="w-4 h-4 mr-2" />
                                  Gestionar Usuario
                                </DropdownMenuItem>
                                
                                {/* 🔗 Crear Enlace de Afiliado */}
                                <DropdownMenuItem onClick={async () => {
                                  await handleCreateAffiliateLink(user.id);
                                }}>
                                  <Link2 className="w-4 h-4 mr-2" />
                                  Crear Enlace de Afiliado
                                </DropdownMenuItem>
                                
                                {/* 🔐 Eliminar - Solo Admin */}
                                {isAdmin && (
                                  <DropdownMenuItem className="text-destructive">
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Eliminar
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                            </div>
                          </div>

                          <div className="space-y-3 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">Rol</span>
                              <Badge className={cn("text-xs", getRoleColor(user.rol_nombre))}>
                                {user.rol_nombre || 'Sin rol'}
                              </Badge>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">Estado</span>
                              <Badge className={cn("text-xs", getStatusColor(user.activo))}>
                                {user.activo ? 'Activo' : 'Inactivo'}
                              </Badge>
                            </div>

                            {user.telefono && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Phone className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{user.telefono}</span>
                              </div>
                            )}

                            {user.fecha_creacion && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{safeFormatDate(user.fecha_creacion)}</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Tab Roles */}
            <TabsContent value="roles" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Roles del Sistema</h2>
                <Dialog open={isCreateRoleOpen} onOpenChange={setIsCreateRoleOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Nuevo Rol
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Crear Nuevo Rol</DialogTitle>
                    </DialogHeader>
                    <CreateRoleForm onClose={() => setIsCreateRoleOpen(false)} />
                  </DialogContent>
                </Dialog>
              </div>

              {rolesLoading ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {[...Array(4)].map((_, index) => (
                    <Card key={index}>
                      <CardContent className="p-6">
                        <div className="space-y-3">
                          <Skeleton className="h-6 w-32" />
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-8 w-24" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {roles.map((role: any, index: number) => (
                    <motion.div
                      key={role.id}
                      variants={itemVariants}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card 
                        className={cn(
                          "hover:shadow-lg transition-all cursor-pointer",
                          selectedRole?.id === role.id && "ring-2 ring-primary"
                        )}
                        onClick={() => setSelectedRole(role)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-lg">{role.name}</h3>
                            <Badge className={getRoleColor(role.name)}>
                              {role.user_count} usuarios
                            </Badge>
                          </div>
                          
                          <p className="text-muted-foreground text-sm mb-4">
                            {role.description}
                          </p>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              Creado: {safeFormatDate(role.created_at)}
                            </span>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedRole(role)}
                            >
                              <Settings className="w-4 h-4 mr-2" />
                              Configurar
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Panel de configuración de permisos */}
              {selectedRole && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6"
                >
                  <RolePermissionsPanel 
                    role={selectedRole} 
                    permissions={permissions}
                    rolePermissions={rolePermissions}
                  />
                </motion.div>
              )}
            </TabsContent>

            {/* Tab Permisos */}
            <TabsContent value="permissions" className="space-y-6">
              <h2 className="text-xl font-semibold">Permisos del Sistema</h2>
              
              {permissionsLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(9)].map((_, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-full" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {permissions.map((permission: any, index: number) => (
                    <motion.div
                      key={permission.id}
                      variants={itemVariants}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Shield className="w-4 h-4 text-primary" />
                            <h3 className="font-medium text-sm">{permission.name}</h3>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {permission.description}
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* 🔐 MÓDULO 2: Tab Dashboard de Permisos */}
            {isAdmin && (
              <TabsContent value="dashboard" className="space-y-6">
                <PermissionsDashboard
                  users={users}
                  roles={roles}
                  permissions={permissions}
                  onRefresh={async () => {
                    try {
                      setIsUpdating(true);
                      await refreshUser();
                      await new Promise(resolve => setTimeout(resolve, 300));
                      await queryClient.invalidateQueries({ queryKey: ['users'] });
                      await queryClient.invalidateQueries({ queryKey: ['roles'] });
                      await queryClient.invalidateQueries({ queryKey: ['permissions'] });
                    } finally {
                      setIsUpdating(false);
                    }
                  }}
                />
              </TabsContent>
            )}

            {/* 🔐 MÓDULO 2: Tab Auditoría */}
            {isAdmin && (
              <TabsContent value="audit" className="space-y-6">
                <PermissionsAuditLog />
              </TabsContent>
            )}

            {/* 🔐 Fase 5: Edición avanzada de permisos por pestaña y overrides */}
            {isAdmin && selectedRole && (
              <TabsContent value="advanced" className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium mb-2">Permisos por pestaña (Rol seleccionado)</h3>
                    <RoleTabPermissionsEditor roleId={String(selectedRole.id)} />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium mb-2">Overrides por usuario</h3>
                    <UserCustomPermissionsEditor />
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </motion.div>

        {/* 🔐 MÓDULO 2: Wizard de Creación de Roles */}
        <RoleCreationWizard
          isOpen={isRoleWizardOpen}
          onClose={() => setIsRoleWizardOpen(false)}
          onSuccess={async () => {
            try {
              setIsUpdating(true);
              await refreshUser();
              await new Promise(resolve => setTimeout(resolve, 300));
              await queryClient.invalidateQueries({ queryKey: ['users'] });
              await queryClient.invalidateQueries({ queryKey: ['roles'] });
            } finally {
              setIsUpdating(false);
            }
          }}
        />

        {/* 🔐 Modal Unificado de Gestión de Usuario */}
        {selectedUser && (
          <UnifiedUserModal
            isOpen={isUserModalOpen}
            onClose={() => {
              setIsUserModalOpen(false);
              setSelectedUser(null);
            }}
            user={selectedUser}
            currentUserRole={currentUserRole}
            onUserUpdated={async () => {
              try {
                // 🔒 Activar flag para prevenir cierre de UI
                setIsUpdating(true);
                console.log('🔄 Iniciando actualización de usuario...');
                
                // Primero refrescar el usuario actual
                await refreshUser();
                
                // Esperar un poco para asegurar que el estado se actualice
                await new Promise(resolve => setTimeout(resolve, 500));
                
                // Luego invalidar las queries para recargar los datos
                console.log('🔄 Invalidando queries...');
                await queryClient.invalidateQueries({ queryKey: ['users'] });
                await queryClient.invalidateQueries({ queryKey: ['roles'] });
                await queryClient.invalidateQueries({ queryKey: ['permissions'] });
                
                // Esperar a que las queries se recarguen
                await new Promise(resolve => setTimeout(resolve, 500));
                
                console.log('✅ Actualización completa');
              } finally {
                // 🔓 Desactivar flag después de actualizar
                setIsUpdating(false);
              }
            }}
          />
        )}

        {/* 🔗 Modal para mostrar enlace de afiliado */}
        <Dialog open={showAffiliateModal} onOpenChange={setShowAffiliateModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Enlace de Afiliado Creado</DialogTitle>
              <DialogDescription>
                Comparte este enlace para atraer candidatos a tu cuenta.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm font-mono break-all">{affiliateLink}</p>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={() => copyToClipboard(affiliateLink || '')}
                  className="flex-1"
                >
                  <Link2 className="w-4 h-4 mr-2" />
                  Copiar Enlace
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAffiliateModal(false)}
                >
                  Cerrar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </Layout>
  );
}

// Componentes auxiliares
function CreateUserForm({ onClose, setIsUpdating }: { 
  onClose: () => void; 
  setIsUpdating: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    rol_id: 0, // Sin rol seleccionado por defecto
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createUserMutation = useCreateUser();
  const { refreshUser } = useAuth();
  const queryClient = useQueryClient();
  
  // Lista fija de roles disponibles
  const roles = [
    { id: 1, name: 'Administrador' },
    { id: 2, name: 'Reclutador' },
    { id: 3, name: 'Supervisor' }
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^@]+@[^@]+\.[^@]+$/.test(formData.email)) {
      newErrors.email = 'El formato del email no es válido';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 8) {
      newErrors.password = 'La contraseña debe tener mínimo 8 caracteres';
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Debe incluir al menos una mayúscula';
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = 'Debe incluir al menos una minúscula';
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = 'Debe incluir al menos un número';
    } else if (!/[!@#$%^&*(),.?:{}|<>]/.test(formData.password)) {
      newErrors.password = 'Debe incluir al menos un carácter especial';
    }

    if (!formData.rol_id || formData.rol_id === 0) {
      newErrors.rol_id = 'Debes seleccionar un rol';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await createUserMutation.mutateAsync({
        nombre: formData.nombre.trim(),
        email: formData.email.trim(),
        password: formData.password,
        telefono: formData.telefono.trim(),
        rol_id: formData.rol_id,
      });
      onClose();
      // Refrescar datos sin recargar la página
      try {
        setIsUpdating(true);
        await refreshUser();
        await new Promise(resolve => setTimeout(resolve, 300));
        await queryClient.invalidateQueries({ queryKey: ['users'] });
      } finally {
        setIsUpdating(false);
      }
    } catch (error) {
      console.error('Error al crear usuario:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="nombre">Nombre Completo *</Label>
        <Input
          id="nombre"
          placeholder="Juan Pérez García"
          value={formData.nombre}
          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
          className={errors.nombre ? 'border-red-500' : ''}
        />
        {errors.nombre && (
          <p className="text-xs text-red-500 mt-1">{errors.nombre}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          placeholder="juan@empresa.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className={errors.email ? 'border-red-500' : ''}
        />
        {errors.email && (
          <p className="text-xs text-red-500 mt-1">{errors.email}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="password">Contraseña *</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className={errors.password ? 'border-red-500' : ''}
        />
        {errors.password && (
          <p className="text-xs text-red-500 mt-1">{errors.password}</p>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          Mínimo 8 caracteres, incluir mayúsculas, minúsculas, números y símbolos
        </p>
      </div>
      
      <div>
        <Label htmlFor="telefono">Teléfono</Label>
        <Input
          id="telefono"
          placeholder="+52 55 1234 5678"
          value={formData.telefono}
          onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
        />
      </div>
      
      <div>
        <Label htmlFor="rol_id">Rol *</Label>
        <select
          id="rol_id"
          className={`w-full p-2 border rounded-md bg-background ${errors.rol_id ? 'border-red-500' : ''}`}
          value={formData.rol_id}
          onChange={(e) => setFormData({ ...formData, rol_id: parseInt(e.target.value) })}
        >
          <option value="0">Seleccionar rol</option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
        {errors.rol_id && (
          <p className="text-xs text-red-500 mt-1">{errors.rol_id}</p>
        )}
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          onClick={onClose}
          variant="outline"
          className="flex-1"
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          className="flex-1"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creando...' : 'Crear Usuario'}
        </Button>
      </div>
    </div>
  );
}

function CreateRoleForm({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="roleName">Nombre del Rol</Label>
        <Input id="roleName" placeholder="Supervisor" />
      </div>
      
      <div>
        <Label htmlFor="roleDescription">Descripción</Label>
        <Textarea 
          id="roleDescription" 
          placeholder="Descripción del rol y sus responsabilidades..."
          rows={3}
        />
      </div>

      <div className="flex gap-3 pt-4">
        <Button onClick={onClose} variant="outline" className="flex-1">
          Cancelar
        </Button>
        <Button className="flex-1">
          Crear Rol
        </Button>
      </div>
    </div>
  );
}

function RolePermissionsPanel({ role, permissions, rolePermissions }: { 
  role: any; 
  permissions: any[]; 
  rolePermissions: any[] 
}) {
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>(
    rolePermissions.map((p: any) => p.id)
  );

  const togglePermission = (permissionId: number) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Permisos para: {role.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Selecciona los permisos que tendrá este rol
          </p>
          
          <div className="grid gap-3 md:grid-cols-2">
            {permissions.map((permission: any) => (
              <div key={permission.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`permission-${permission.id}`}
                  checked={selectedPermissions.includes(permission.id)}
                  onCheckedChange={() => togglePermission(permission.id)}
                />
                <Label 
                  htmlFor={`permission-${permission.id}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {permission.name}
                </Label>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1">
              Cancelar
            </Button>
            <Button className="flex-1">
              Guardar Permisos
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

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
  Phone
} from "lucide-react";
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
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useUsers, useRoles, usePermissions, useRolePermissions } from "@/hooks/useApiQueries";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function UsersManagement() {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);

  const { data: usersData, isLoading: usersLoading, error: usersError } = useUsers();
  const { data: rolesData, isLoading: rolesLoading } = useRoles();
  const { data: permissionsData, isLoading: permissionsLoading } = usePermissions();
  const { data: rolePermissionsData } = useRolePermissions(selectedRole?.id?.toString() || '');

  const users = usersData?.data || [];
  const roles = rolesData?.data || [];
  const permissions = permissionsData?.data || [];
  const rolePermissions = rolePermissionsData?.data?.permissions || [];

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
            <h1 className="text-3xl font-bold text-foreground">Gestión de Usuarios</h1>
            <p className="text-muted-foreground">
              Administra usuarios, roles y permisos del sistema
            </p>
          </div>
          <div className="flex gap-3">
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
                <CreateUserForm onClose={() => setIsCreateUserOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div variants={itemVariants}>
          <Tabs defaultValue="users" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Usuarios
              </TabsTrigger>
              <TabsTrigger value="roles" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Roles
              </TabsTrigger>
              <TabsTrigger value="permissions" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Permisos
              </TabsTrigger>
            </TabsList>

            {/* Tab Usuarios */}
            <TabsContent value="users" className="space-y-6">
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
                                <DropdownMenuItem onClick={() => setSelectedUser(user)}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Ver Detalles
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Eliminar
                                </DropdownMenuItem>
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
                                <span className="truncate">{new Date(user.fecha_creacion).toLocaleDateString()}</span>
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
                              Creado: {new Date(role.created_at).toLocaleDateString()}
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
          </Tabs>
        </motion.div>

        {/* Modal de detalles de usuario */}
        {selectedUser && (
          <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Detalles del Usuario</DialogTitle>
              </DialogHeader>
              <UserDetailsModal user={selectedUser} />
            </DialogContent>
          </Dialog>
        )}
      </motion.div>
    </Layout>
  );
}

// Componentes auxiliares
function CreateUserForm({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="firstName">Nombre</Label>
          <Input id="firstName" placeholder="Juan" />
        </div>
        <div>
          <Label htmlFor="lastName">Apellido</Label>
          <Input id="lastName" placeholder="Pérez" />
        </div>
      </div>
      
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="juan@empresa.com" />
      </div>
      
      <div>
        <Label htmlFor="username">Nombre de usuario</Label>
        <Input id="username" placeholder="jperez" />
      </div>
      
      <div>
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" type="password" placeholder="••••••••" />
      </div>
      
      <div>
        <Label htmlFor="phone">Teléfono</Label>
        <Input id="phone" placeholder="+34 600 123 456" />
      </div>
      
      <div>
        <Label htmlFor="role">Rol</Label>
        <select className="w-full p-2 border rounded-md">
          <option value="">Seleccionar rol</option>
          <option value="1">Admin</option>
          <option value="2">Reclutador</option>
          <option value="3">Coordinador</option>
        </select>
      </div>

      <div className="flex gap-3 pt-4">
        <Button onClick={onClose} variant="outline" className="flex-1">
          Cancelar
        </Button>
        <Button className="flex-1">
          Crear Usuario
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

function UserDetailsModal({ user }: { user: any }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold mb-3">Información Personal</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">{user.email}</span>
            </div>
            {user.telefono && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{user.telefono}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">
                Registrado: {new Date(user.fecha_creacion).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-3">Información del Rol</h3>
          <div className="space-y-2">
            <Badge className="bg-blue-100 text-blue-800">
              {user.rol_nombre || 'Sin rol asignado'}
            </Badge>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm">
                Estado: {user.activo ? 'Activo' : 'Inactivo'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">Asignaciones</h3>
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Vacantes Asignadas</span>
              </div>
              <p className="text-2xl font-bold text-primary">12</p>
              <p className="text-xs text-muted-foreground">Activas</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Building className="w-4 h-4 text-success" />
                <span className="text-sm font-medium">Clientes Asignados</span>
              </div>
              <p className="text-2xl font-bold text-success">5</p>
              <p className="text-xs text-muted-foreground">Activos</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-3">Actividad Reciente</h3>
        <div className="space-y-2">
          {[1, 2, 3].map((_, index) => (
            <div key={index} className="flex items-center gap-3 p-3 rounded-lg border">
              <Activity className="w-4 h-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm">Creó una nueva postulación</p>
                <p className="text-xs text-muted-foreground">hace 2 horas</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


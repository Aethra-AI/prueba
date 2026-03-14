// 🔐 MÓDULO F4: Página de gestión de equipos
import React, { useEffect, useState } from 'react';
import { useTeam, TeamMember, AvailableMember } from '@/hooks/useTeam';
import { useAuth } from '@/contexts/AuthContext';
import { ManagersOnly } from '@/components/shared/RoleGuard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  Mail, 
  Phone, 
  Calendar,
  Shield,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

export default function TeamManagement() {
  const { user, isAdmin } = useAuth();
  const { 
    teamData, 
    availableMembers, 
    isLoading, 
    error,
    loadMyTeam,
    loadAvailableMembers,
    addMember,
    removeMember
  } = useTeam();
  
  const [selectedMember, setSelectedMember] = useState<number | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);

  useEffect(() => {
    loadMyTeam();
    loadAvailableMembers();
  }, []);

  const handleAddMember = async (memberId: number) => {
    const success = await addMember(memberId);
    if (success) {
      toast.success('Miembro agregado exitosamente');
      setIsAddDialogOpen(false);
      setSelectedMember(null);
    } else {
      toast.error(error || 'Error al agregar miembro');
    }
  };

  const handleRemoveMember = async (memberId: number) => {
    const success = await removeMember(memberId);
    if (success) {
      toast.success('Miembro removido exitosamente');
      setIsRemoveDialogOpen(false);
      setSelectedMember(null);
    } else {
      toast.error(error || 'Error al remover miembro');
    }
  };

  return (
    <ManagersOnly 
      fallback={
        <Alert variant="destructive" className="m-8">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            No tienes permisos para acceder a la gestión de equipos.
          </AlertDescription>
        </Alert>
      }
    >
      <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Equipos</h1>
          <p className="text-muted-foreground mt-2">
            Administra los miembros de tu equipo de reclutamiento
          </p>
        </div>

        {/* Error global */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Card del equipo actual */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Mi Equipo
                </CardTitle>
                <CardDescription>
                  {teamData?.supervisor.nombre || user?.nombre} - {teamData?.total_members || 0} miembros
                </CardDescription>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => loadAvailableMembers()}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Agregar Miembro
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Agregar Miembro al Equipo</DialogTitle>
                    <DialogDescription>
                      Selecciona un reclutador para agregar a tu equipo
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4 mt-4">
                    {isLoading ? (
                      <p className="text-center text-muted-foreground">Cargando...</p>
                    ) : availableMembers.length === 0 ? (
                      <Alert>
                        <AlertDescription>
                          No hay reclutadores disponibles para agregar
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {availableMembers.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent cursor-pointer"
                            onClick={() => setSelectedMember(member.id)}
                          >
                            <div>
                              <p className="font-medium">{member.nombre}</p>
                              <p className="text-sm text-muted-foreground flex items-center gap-2">
                                <Mail className="h-3 w-3" />
                                {member.email}
                              </p>
                              {member.telefono && (
                                <p className="text-sm text-muted-foreground flex items-center gap-2">
                                  <Phone className="h-3 w-3" />
                                  {member.telefono}
                                </p>
                              )}
                            </div>
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddMember(member.id);
                              }}
                              disabled={selectedMember === member.id}
                            >
                              Agregar
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading && !teamData ? (
              <p className="text-center text-muted-foreground py-8">Cargando equipo...</p>
            ) : !teamData || teamData.team_members.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No tienes miembros en tu equipo</p>
                <p className="text-sm mt-2">Agrega reclutadores para empezar a colaborar</p>
              </div>
            ) : (
              <div className="space-y-3">
                {teamData.team_members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary">
                            {member.nombre.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{member.nombre}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {member.email}
                            </span>
                            {member.telefono && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {member.telefono}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right mr-4">
                        <Badge variant="secondary">{member.rol_nombre}</Badge>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(member.assigned_at).toLocaleDateString('es-HN')}
                        </p>
                      </div>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => setSelectedMember(member.id)}
                          >
                            <UserMinus className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>¿Remover miembro del equipo?</DialogTitle>
                            <DialogDescription>
                              Estás a punto de remover a <strong>{member.nombre}</strong> de tu equipo.
                              Esta acción no eliminará al usuario, solo lo removerá de tu equipo.
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="flex gap-3 mt-4">
                            <Button
                              variant="destructive"
                              onClick={() => handleRemoveMember(member.id)}
                              disabled={isLoading}
                            >
                              Sí, remover
                            </Button>
                            <Button variant="outline" onClick={() => setSelectedMember(null)}>
                              Cancelar
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Información adicional */}
        <Card>
          <CardHeader>
            <CardTitle>Sobre la gestión de equipos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• Los miembros de tu equipo podrán ver y gestionar los recursos que tú crees</p>
            <p>• Solo puedes agregar usuarios con rol "Reclutador"</p>
            <p>• Remover un miembro no elimina al usuario, solo lo separa de tu equipo</p>
            {isAdmin() && (
              <p className="text-primary font-medium">
                • Como Admin, puedes gestionar los equipos de todos los supervisores
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </ManagersOnly>
  );
}


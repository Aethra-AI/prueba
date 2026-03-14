// 🚀 MÓDULO 1: Modal para asignación masiva de candidatos
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Users, 
  Info,
  Eye,
  Edit,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';

interface MassAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidateIds: number[];
  onSuccess?: () => void;
}

interface User {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  activo: number;
  candidatos_asignados?: number;
}

const ACCESS_LEVELS = [
  { value: 'read', label: 'Solo ver', icon: Eye, description: 'Ver detalles del candidato' },
  { value: 'write', label: 'Ver y editar', icon: Edit, description: 'Ver y modificar el candidato' },
  { value: 'full', label: 'Control total', icon: ShieldCheck, description: 'Ver, editar y eliminar' },
];

export function MassAssignmentModal({ 
  isOpen, 
  onClose, 
  candidateIds,
  onSuccess 
}: MassAssignmentModalProps) {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const [accessLevel, setAccessLevel] = useState('read');
  const [jobId, setJobId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadAvailableUsers();
    }
  }, [isOpen]);

  const loadAvailableUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/users/available-for-assignment`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      } else {
        toast.error('Error al cargar usuarios disponibles');
      }
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Error al cargar usuarios');
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleAssign = async () => {
    if (!targetUserId) {
      toast.error('Selecciona un usuario');
      return;
    }

    if (candidateIds.length === 0) {
      toast.error('No hay candidatos seleccionados');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/candidates/assign-batch`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          candidate_ids: candidateIds,
          target_user_id: parseInt(targetUserId),
          access_level: accessLevel
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al asignar candidatos');
      }

      const data = await response.json();
      setJobId(data.job_id);
      
      toast.success(
        `Asignación masiva iniciada para ${candidateIds.length} candidatos`,
        {
          description: `Tiempo estimado: ${data.estimated_time || 'Calculando...'}`
        }
      );

      // Llamar callback de éxito
      if (onSuccess) {
        onSuccess();
      }

      // Cerrar modal después de 2 segundos
      setTimeout(() => {
        handleClose();
      }, 2000);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setTargetUserId('');
    setAccessLevel('read');
    setJobId(null);
    onClose();
  };

  const selectedUser = users.find(u => u.id === parseInt(targetUserId));

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Asignación Masiva de Candidatos
          </DialogTitle>
          <DialogDescription>
            Asignar {candidateIds.length} candidato{candidateIds.length !== 1 ? 's' : ''} a un usuario específico
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Información de candidatos */}
          <Alert className="bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Se asignarán <strong>{candidateIds.length} candidatos</strong> al usuario seleccionado.
              {candidateIds.length > 1000 && (
                <span className="block mt-1">
                  ⚡ La asignación se procesará en lotes para optimizar el rendimiento.
                </span>
              )}
            </AlertDescription>
          </Alert>

          {/* Selección de usuario */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Usuario Destino <span className="text-red-500">*</span>
              </label>
              <Select 
                value={targetUserId} 
                onValueChange={setTargetUserId}
                disabled={isLoadingUsers || isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingUsers ? "Cargando usuarios..." : "Seleccionar usuario..."} />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      <div className="flex items-center justify-between w-full">
                        <div>
                          <span className="font-medium">{user.nombre}</span>
                          <span className="text-xs text-muted-foreground ml-2">({user.rol})</span>
                        </div>
                        {user.candidatos_asignados !== undefined && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {user.candidatos_asignados} asignados
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Nivel de acceso */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Nivel de Acceso <span className="text-red-500">*</span>
              </label>
              <Select 
                value={accessLevel} 
                onValueChange={setAccessLevel}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACCESS_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      <div className="flex items-center gap-2">
                        <level.icon className="h-4 w-4" />
                        <div>
                          <div className="font-medium">{level.label}</div>
                          <div className="text-xs text-muted-foreground">{level.description}</div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Resumen de asignación */}
          {selectedUser && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>{candidateIds.length} candidatos</strong> serán asignados a{' '}
                <strong>{selectedUser.nombre}</strong> ({selectedUser.rol}) con nivel de acceso{' '}
                <strong>{ACCESS_LEVELS.find(l => l.value === accessLevel)?.label}</strong>
              </AlertDescription>
            </Alert>
          )}

          {/* Explicación de niveles de acceso */}
          <div className="bg-muted/30 p-4 rounded-lg space-y-2 text-sm">
            <p className="font-medium">Niveles de Acceso:</p>
            <ul className="space-y-1 text-muted-foreground">
              <li>• <strong>Solo ver:</strong> El usuario puede ver el candidato pero no modificarlo</li>
              <li>• <strong>Ver y editar:</strong> El usuario puede ver y modificar el candidato</li>
              <li>• <strong>Control total:</strong> El usuario puede ver, editar y eliminar el candidato</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleAssign} 
            disabled={isLoading || !targetUserId || candidateIds.length === 0}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Asignando...
              </>
            ) : (
              <>
                <Users className="h-4 w-4 mr-2" />
                Asignar {candidateIds.length} Candidato{candidateIds.length !== 1 ? 's' : ''}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

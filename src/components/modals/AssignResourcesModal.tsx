// 🔐 Modal para asignar recursos específicos a usuarios
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Link2, 
  Trash2, 
  Info,
  Users,
  Briefcase,
  Building,
  Eye,
  Edit,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';

interface Assignment {
  id: number;
  resource_type: string;
  resource_id: number;
  resource_name: string;
  access_level: string;
  assigned_at: string;
  assigned_by_name: string;
}

interface AssignResourcesModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
}

const RESOURCE_TYPES = [
  { value: 'vacancy', label: 'Vacante', icon: Briefcase },
  { value: 'client', label: 'Cliente', icon: Building },
  { value: 'candidate', label: 'Candidato', icon: Users },
];

const ACCESS_LEVELS = [
  { value: 'read', label: 'Solo ver', icon: Eye, description: 'Ver detalles del recurso' },
  { value: 'write', label: 'Ver y editar', icon: Edit, description: 'Ver y modificar el recurso' },
  { value: 'full', label: 'Control total', icon: ShieldCheck, description: 'Ver, editar y eliminar' },
];

export function AssignResourcesModal({ isOpen, onClose, user }: AssignResourcesModalProps) {
  const { token } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [resourceType, setResourceType] = useState('vacancy');
  const [resourceId, setResourceId] = useState('');
  const [accessLevel, setAccessLevel] = useState('write');
  const [availableResources, setAvailableResources] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen && user) {
      loadAssignments();
      loadAvailableResources();
    }
  }, [isOpen, user, resourceType]);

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
        // Normalizar respuesta (algunos endpoints retornan array directo, otros {data: []})
        const resources = Array.isArray(data) ? data : (data.data || []);
        setAvailableResources(resources);
      }
    } catch (error) {
      console.error('Error loading resources:', error);
    }
  };

  const handleAssign = async () => {
    if (!resourceId) {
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
          resource_id: parseInt(resourceId),
          access_level: accessLevel
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al asignar recurso');
      }

      toast.success('Recurso asignado exitosamente');
      setResourceId('');
      loadAssignments();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveAssignment = async (assignmentId: number) => {
    if (!confirm('¿Estás seguro de remover esta asignación?')) return;

    try {
      const response = await fetch(`${getApiUrl()}/api/users/${user.id}/assignments/${assignmentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al remover asignación');
      }

      toast.success('Asignación removida');
      loadAssignments();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      toast.error(errorMessage);
    }
  };

  const getResourceIcon = (type: string) => {
    const resource = RESOURCE_TYPES.find(r => r.value === type);
    return resource?.icon || Building;
  };

  const getAccessLevelBadge = (level: string) => {
    switch (level) {
      case 'read': return <Badge variant="secondary">Solo ver</Badge>;
      case 'write': return <Badge variant="default">Ver y editar</Badge>;
      case 'full': return <Badge variant="destructive">Control total</Badge>;
      default: return <Badge>{level}</Badge>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Asignar Recursos a {user?.nombre}
          </DialogTitle>
          <DialogDescription>
            Asigna vacantes, clientes o candidatos específicos con niveles de acceso personalizados
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Información */}
          <Alert className="bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Las asignaciones específicas complementan los permisos del rol. 
              El usuario podrá acceder a estos recursos con el nivel especificado.
            </AlertDescription>
          </Alert>

          {/* Formulario de asignación */}
          <div className="grid gap-4 p-4 border rounded-lg bg-muted/30">
            <h3 className="font-semibold">Asignar Nuevo Recurso</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tipo de recurso */}
              <div>
                <label className="text-sm font-medium mb-2 block">Tipo de Recurso</label>
                <Select value={resourceType} onValueChange={setResourceType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RESOURCE_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="h-4 w-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Recurso específico */}
              <div>
                <label className="text-sm font-medium mb-2 block">Recurso</label>
                <Select value={resourceId} onValueChange={setResourceId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableResources.map((resource) => {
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

              {/* Nivel de acceso */}
              <div>
                <label className="text-sm font-medium mb-2 block">Nivel de Acceso</label>
                <Select value={accessLevel} onValueChange={setAccessLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCESS_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        <div className="flex items-center gap-2">
                          <level.icon className="h-4 w-4" />
                          {level.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleAssign} disabled={isLoading || !resourceId} className="w-full">
              <Link2 className="h-4 w-4 mr-2" />
              {isLoading ? 'Asignando...' : 'Asignar Recurso'}
            </Button>
          </div>

          {/* Lista de asignaciones actuales */}
          <div>
            <h3 className="font-semibold mb-3">Recursos Asignados ({assignments.length})</h3>
            
            {assignments.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No hay recursos asignados específicamente a este usuario
                </AlertDescription>
              </Alert>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Tipo</TableHead>
                      <TableHead>Recurso</TableHead>
                      <TableHead>Nivel de Acceso</TableHead>
                      <TableHead>Asignado Por</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.map((assignment) => {
                      const ResourceIcon = getResourceIcon(assignment.resource_type);
                      
                      return (
                        <TableRow key={assignment.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <ResourceIcon className="h-4 w-4" />
                              <span className="capitalize">{assignment.resource_type === 'vacancy' ? 'Vacante' : assignment.resource_type === 'client' ? 'Cliente' : 'Candidato'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {assignment.resource_name || `ID: ${assignment.resource_id}`}
                          </TableCell>
                          <TableCell>
                            {getAccessLevelBadge(assignment.access_level)}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {assignment.assigned_by_name || 'Sistema'}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(assignment.assigned_at).toLocaleDateString('es-HN')}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveAssignment(assignment.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Explicación de niveles de acceso */}
          <div className="bg-muted/30 p-4 rounded-lg space-y-2 text-sm">
            <p className="font-medium">Niveles de Acceso:</p>
            <ul className="space-y-1 text-muted-foreground">
              <li>• <strong>Solo ver:</strong> El usuario puede ver el recurso pero no modificarlo</li>
              <li>• <strong>Ver y editar:</strong> El usuario puede ver y modificar el recurso</li>
              <li>• <strong>Control total:</strong> El usuario puede ver, editar y eliminar el recurso</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


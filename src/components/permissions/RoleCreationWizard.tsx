// 🔐 MÓDULO 2: Wizard para crear roles personalizados
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Shield,
  ArrowRight,
  ArrowLeft,
  Check,
  Info,
  Users,
  Briefcase,
  Building,
  FileText,
  Calendar,
  DollarSign,
  BarChart,
  UserCog,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { getApiUrl } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

interface RoleCreationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const RESOURCES = [
  { key: 'candidates', label: 'Candidatos', icon: Users, description: 'Gestión de candidatos' },
  { key: 'vacancies', label: 'Vacantes', icon: Briefcase, description: 'Gestión de vacantes' },
  { key: 'clients', label: 'Clientes', icon: Building, description: 'Gestión de clientes' },
  { key: 'applications', label: 'Aplicaciones', icon: FileText, description: 'Postulaciones' },
  { key: 'interviews', label: 'Entrevistas', icon: Calendar, description: 'Entrevistas' },
  { key: 'hired', label: 'Contratados', icon: DollarSign, description: 'Candidatos contratados' },
  { key: 'dashboard', label: 'Dashboard', icon: BarChart, description: 'Panel de control' },
  { key: 'users', label: 'Usuarios', icon: UserCog, description: 'Gestión de usuarios' },
];

const PERMISSION_LEVELS = [
  { key: 'none', label: 'Sin acceso', color: 'bg-red-100 text-red-800' },
  { key: 'read', label: 'Solo ver', color: 'bg-yellow-100 text-yellow-800' },
  { key: 'write', label: 'Ver y editar', color: 'bg-blue-100 text-blue-800' },
  { key: 'full', label: 'Control total', color: 'bg-green-100 text-green-800' },
];

export function RoleCreationWizard({ isOpen, onClose, onSuccess }: RoleCreationWizardProps) {
  const { token } = useAuth();
  const [step, setStep] = useState(1);
  const [isCreating, setIsCreating] = useState(false);

  // Paso 1: Información básica
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');

  // Paso 2: Permisos
  const [permissions, setPermissions] = useState<Record<string, string>>({});

  const handlePermissionChange = (resource: string, level: string) => {
    setPermissions(prev => ({
      ...prev,
      [resource]: level
    }));
  };

  const handleNext = () => {
    if (step === 1) {
      if (!roleName.trim()) {
        toast.error('El nombre del rol es requerido');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      // Convertir permisos a formato del backend
      const formattedPermissions: Record<string, any> = {};
      
      Object.entries(permissions).forEach(([resource, level]) => {
        if (level !== 'none') {
          formattedPermissions[resource] = {
            view_scope: level === 'read' || level === 'write' || level === 'full' ? 'all' : 'none',
            create: level === 'write' || level === 'full',
            edit_scope: level === 'write' || level === 'full' ? 'all' : 'none',
            delete_scope: level === 'full' ? 'all' : 'none'
          };
        }
      });

      const response = await fetch(`${getApiUrl()}/api/roles`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nombre: roleName,
          descripcion: roleDescription,
          permisos: formattedPermissions
        })
      });

      if (response.ok) {
        toast.success('Rol creado exitosamente');
        if (onSuccess) {
          onSuccess();
        }
        handleClose();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al crear rol');
      }
    } catch (error) {
      console.error('Error creating role:', error);
      toast.error('Error al crear rol');
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setRoleName('');
    setRoleDescription('');
    setPermissions({});
    onClose();
  };

  const getPermissionsSummary = () => {
    const summary = Object.entries(permissions).filter(([_, level]) => level !== 'none');
    return summary.length;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Crear Nuevo Rol
          </DialogTitle>
          <DialogDescription>
            Paso {step} de 3: {step === 1 ? 'Información básica' : step === 2 ? 'Configurar permisos' : 'Revisión'}
          </DialogDescription>
        </DialogHeader>

        {/* Progress Bar */}
        <div className="flex gap-2 mb-6">
          {[1, 2, 3].map(s => (
            <div
              key={s}
              className={cn(
                "flex-1 h-2 rounded-full transition-colors",
                s <= step ? "bg-blue-600" : "bg-muted"
              )}
            />
          ))}
        </div>

        {/* Paso 1: Información Básica */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="roleName">Nombre del Rol *</Label>
              <Input
                id="roleName"
                placeholder="Ej: Coordinador de Reclutamiento"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="roleDescription">Descripción</Label>
              <Textarea
                id="roleDescription"
                placeholder="Describe las responsabilidades de este rol..."
                value={roleDescription}
                onChange={(e) => setRoleDescription(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>

            <Alert className="bg-blue-50 border-blue-200">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-900">
                El nombre del rol debe ser descriptivo y único. Podrás configurar los permisos en el siguiente paso.
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Paso 2: Permisos */}
        {step === 2 && (
          <div className="space-y-4">
            <Alert className="bg-blue-50 border-blue-200">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-900">
                Selecciona el nivel de acceso para cada recurso. Puedes modificar estos permisos más tarde.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              {RESOURCES.map(resource => (
                <div key={resource.key} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <resource.icon className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <div className="font-medium">{resource.label}</div>
                      <div className="text-xs text-muted-foreground">{resource.description}</div>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {PERMISSION_LEVELS.map(level => (
                      <Button
                        key={level.key}
                        variant={permissions[resource.key] === level.key ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handlePermissionChange(resource.key, level.key)}
                        className={cn(
                          permissions[resource.key] === level.key && level.color
                        )}
                      >
                        {level.label}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Paso 3: Revisión */}
        {step === 3 && (
          <div className="space-y-4">
            <Alert className="bg-green-50 border-green-200">
              <Check className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-900">
                Revisa la configuración antes de crear el rol. Podrás editarlo después si es necesario.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">Información del Rol</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Nombre:</span>{' '}
                    <span className="font-medium">{roleName}</span>
                  </div>
                  {roleDescription && (
                    <div>
                      <span className="text-muted-foreground">Descripción:</span>{' '}
                      <span>{roleDescription}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-3">Permisos Configurados</h3>
                <div className="space-y-2">
                  {Object.entries(permissions)
                    .filter(([_, level]) => level !== 'none')
                    .map(([resource, level]) => {
                      const resourceInfo = RESOURCES.find(r => r.key === resource);
                      const levelInfo = PERMISSION_LEVELS.find(l => l.key === level);
                      
                      return (
                        <div key={resource} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            {resourceInfo && <resourceInfo.icon className="h-4 w-4 text-blue-600" />}
                            <span>{resourceInfo?.label}</span>
                          </div>
                          <Badge className={levelInfo?.color}>
                            {levelInfo?.label}
                          </Badge>
                        </div>
                      );
                    })}
                  {getPermissionsSummary() === 0 && (
                    <div className="text-sm text-muted-foreground text-center py-4">
                      No se han configurado permisos
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {step > 1 && (
            <Button variant="outline" onClick={handleBack} disabled={isCreating}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Atrás
            </Button>
          )}
          
          {step < 3 ? (
            <Button onClick={handleNext}>
              Siguiente
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleCreate} disabled={isCreating}>
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creando...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Crear Rol
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

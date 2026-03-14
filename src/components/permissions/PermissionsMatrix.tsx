// 🔐 MÓDULO 2: Matriz visual de permisos (Roles x Recursos)
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { 
  Users, 
  Briefcase, 
  Building, 
  FileText, 
  Calendar,
  DollarSign,
  BarChart,
  TrendingUp,
  UserCog,
  Tag,
  MessageSquare,
  Search,
  Download,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Eye,
  Edit,
  Trash2,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PermissionsMatrixProps {
  roles: any[];
  rolePermissions: Record<string, any>;
  onPermissionClick?: (roleId: number, resource: string, action: string) => void;
  className?: string;
}

// Definición de recursos y sus iconos
const RESOURCES = [
  { key: 'candidates', label: 'Candidatos', icon: Users, color: 'text-blue-600' },
  { key: 'vacancies', label: 'Vacantes', icon: Briefcase, color: 'text-green-600' },
  { key: 'clients', label: 'Clientes', icon: Building, color: 'text-purple-600' },
  { key: 'applications', label: 'Aplicaciones', icon: FileText, color: 'text-orange-600' },
  { key: 'interviews', label: 'Entrevistas', icon: Calendar, color: 'text-pink-600' },
  { key: 'hired', label: 'Contratados', icon: DollarSign, color: 'text-emerald-600' },
  { key: 'dashboard', label: 'Dashboard', icon: BarChart, color: 'text-indigo-600' },
  { key: 'reports', label: 'Reportes', icon: TrendingUp, color: 'text-cyan-600' },
  { key: 'users', label: 'Usuarios', icon: UserCog, color: 'text-red-600' },
  { key: 'teams', label: 'Equipos', icon: Users, color: 'text-yellow-600' },
  { key: 'tags', label: 'Etiquetas', icon: Tag, color: 'text-gray-600' },
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageSquare, color: 'text-green-500' },
];

// Definición de acciones
const ACTIONS = [
  { key: 'view', label: 'Ver', icon: Eye, shortLabel: 'V' },
  { key: 'create', label: 'Crear', icon: Plus, shortLabel: 'C' },
  { key: 'edit', label: 'Editar', icon: Edit, shortLabel: 'E' },
  { key: 'delete', label: 'Eliminar', icon: Trash2, shortLabel: 'D' },
];

export function PermissionsMatrix({ 
  roles, 
  rolePermissions,
  onPermissionClick,
  className 
}: PermissionsMatrixProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResource, setSelectedResource] = useState<string | null>(null);

  // Filtrar recursos por búsqueda
  const filteredResources = useMemo(() => {
    if (!searchTerm && !selectedResource) return RESOURCES;
    
    return RESOURCES.filter(resource => {
      const matchesSearch = !searchTerm || 
        resource.label.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = !selectedResource || resource.key === selectedResource;
      return matchesSearch && matchesFilter;
    });
  }, [searchTerm, selectedResource]);

  // Obtener estado de permiso
  const getPermissionStatus = (roleId: number, resource: string, action: string) => {
    const permissions = rolePermissions[roleId];
    if (!permissions) return 'none';

    const resourcePerms = permissions[resource];
    if (!resourcePerms) return 'none';

    // Mapear acciones a permisos específicos
    const actionMap: Record<string, string[]> = {
      view: ['view_scope', 'view'],
      create: ['create'],
      edit: ['edit_scope', 'edit'],
      delete: ['delete_scope', 'delete']
    };

    const permKeys = actionMap[action] || [];
    
    for (const key of permKeys) {
      const value = resourcePerms[key];
      
      if (typeof value === 'boolean') {
        return value ? 'full' : 'none';
      }
      
      if (typeof value === 'string') {
        if (value === 'all' || value === 'todos') return 'full';
        if (value === 'own' || value === 'propios') return 'partial';
        if (value === 'team' || value === 'equipo') return 'partial';
        if (value === 'none' || value === 'ninguno') return 'none';
      }
    }

    return 'none';
  };

  // Obtener icono y color según estado
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'full':
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Permiso completo</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      case 'partial':
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <MinusCircle className="h-5 w-5 text-yellow-600" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Permiso parcial (propios o equipo)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      case 'none':
      default:
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <XCircle className="h-5 w-5 text-red-300" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Sin permiso</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
    }
  };

  // Exportar matriz a CSV
  const exportToCSV = () => {
    let csv = 'Recurso,Acción,' + roles.map(r => r.nombre || r.name).join(',') + '\n';
    
    filteredResources.forEach(resource => {
      ACTIONS.forEach(action => {
        const row = [
          resource.label,
          action.label,
          ...roles.map(role => {
            const status = getPermissionStatus(role.id, resource.key, action.key);
            return status === 'full' ? 'Sí' : status === 'partial' ? 'Parcial' : 'No';
          })
        ];
        csv += row.join(',') + '\n';
      });
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `matriz-permisos-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-5 w-5" />
            Matriz de Permisos
          </CardTitle>
          <Button variant="outline" size="sm" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
        
        {/* Filtros */}
        <div className="flex gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar recurso..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedResource === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedResource(null)}
            >
              Todos
            </Button>
            {RESOURCES.slice(0, 4).map(resource => (
              <Button
                key={resource.key}
                variant={selectedResource === resource.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedResource(resource.key)}
              >
                <resource.icon className="h-3 w-3 mr-1" />
                {resource.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Recurso</TableHead>
                <TableHead className="w-[100px]">Acción</TableHead>
                {roles.map(role => (
                  <TableHead key={role.id} className="text-center min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <Badge variant="secondary" className="text-xs">
                        {role.nombre || role.name}
                      </Badge>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResources.map(resource => (
                <React.Fragment key={resource.key}>
                  {ACTIONS.map((action, actionIndex) => (
                    <TableRow key={`${resource.key}-${action.key}`}>
                      {actionIndex === 0 && (
                        <TableCell 
                          rowSpan={ACTIONS.length}
                          className="font-medium border-r"
                        >
                          <div className="flex items-center gap-2">
                            <resource.icon className={cn("h-4 w-4", resource.color)} />
                            <span>{resource.label}</span>
                          </div>
                        </TableCell>
                      )}
                      <TableCell className="text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <action.icon className="h-3 w-3" />
                          {action.label}
                        </div>
                      </TableCell>
                      {roles.map(role => {
                        const status = getPermissionStatus(role.id, resource.key, action.key);
                        return (
                          <TableCell 
                            key={role.id}
                            className="text-center cursor-pointer hover:bg-muted/50 transition-colors"
                            onClick={() => onPermissionClick?.(role.id, resource.key, action.key)}
                          >
                            {getStatusBadge(status)}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Leyenda */}
        <div className="mt-6 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <span className="text-muted-foreground">Permiso completo</span>
          </div>
          <div className="flex items-center gap-2">
            <MinusCircle className="h-4 w-4 text-yellow-600" />
            <span className="text-muted-foreground">Permiso parcial</span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-red-300" />
            <span className="text-muted-foreground">Sin permiso</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

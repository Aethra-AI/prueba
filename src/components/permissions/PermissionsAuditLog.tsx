// 🔐 MÓDULO 2: Log de auditoría de cambios de permisos
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  History,
  Search,
  Filter,
  Download,
  Calendar,
  User,
  Shield,
  Clock,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Edit,
  Plus,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AuditEntry {
  id: number;
  timestamp: string;
  user: string;
  action: 'create' | 'update' | 'delete';
  resource_type: 'role' | 'user_permission';
  resource_name: string;
  changes: {
    before?: any;
    after?: any;
  };
  ip_address?: string;
}

interface PermissionsAuditLogProps {
  className?: string;
}

export function PermissionsAuditLog({ className }: PermissionsAuditLogProps) {
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<AuditEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState<string>('all');
  const [filterResource, setFilterResource] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAuditLog();
  }, []);

  useEffect(() => {
    filterEntries();
  }, [auditEntries, searchTerm, filterAction, filterResource]);

  const loadAuditLog = async () => {
    setIsLoading(true);
    try {
      // Simulación de datos de auditoría (reemplazar con llamada real a API)
      const mockData: AuditEntry[] = [
        {
          id: 1,
          timestamp: new Date().toISOString(),
          user: 'Admin Principal',
          action: 'update',
          resource_type: 'role',
          resource_name: 'Supervisor',
          changes: {
            before: { candidates: { view_scope: 'team' } },
            after: { candidates: { view_scope: 'all' } }
          },
          ip_address: '192.168.1.100'
        },
        {
          id: 2,
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          user: 'Admin Principal',
          action: 'create',
          resource_type: 'role',
          resource_name: 'Coordinador',
          changes: {
            after: { candidates: { view_scope: 'team', create: true } }
          },
          ip_address: '192.168.1.100'
        },
        {
          id: 3,
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          user: 'Supervisor Juan',
          action: 'update',
          resource_type: 'user_permission',
          resource_name: 'María García',
          changes: {
            before: { vacancies: { create: false } },
            after: { vacancies: { create: true } }
          },
          ip_address: '192.168.1.105'
        }
      ];
      
      setAuditEntries(mockData);
    } catch (error) {
      console.error('Error loading audit log:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterEntries = () => {
    let filtered = [...auditEntries];

    // Filtrar por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(entry =>
        entry.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.resource_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtrar por acción
    if (filterAction !== 'all') {
      filtered = filtered.filter(entry => entry.action === filterAction);
    }

    // Filtrar por tipo de recurso
    if (filterResource !== 'all') {
      filtered = filtered.filter(entry => entry.resource_type === filterResource);
    }

    setFilteredEntries(filtered);
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'create':
        return <Plus className="h-4 w-4 text-green-600" />;
      case 'update':
        return <Edit className="h-4 w-4 text-blue-600" />;
      case 'delete':
        return <Trash2 className="h-4 w-4 text-red-600" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'create':
        return 'Creó';
      case 'update':
        return 'Modificó';
      case 'delete':
        return 'Eliminó';
      default:
        return action;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'create':
        return 'bg-green-100 text-green-800';
      case 'update':
        return 'bg-blue-100 text-blue-800';
      case 'delete':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const exportToCSV = () => {
    const csv = [
      ['Fecha', 'Usuario', 'Acción', 'Tipo', 'Recurso', 'IP'].join(','),
      ...filteredEntries.map(entry => [
        format(new Date(entry.timestamp), 'dd/MM/yyyy HH:mm:ss'),
        entry.user,
        getActionLabel(entry.action),
        entry.resource_type === 'role' ? 'Rol' : 'Permiso de Usuario',
        entry.resource_name,
        entry.ip_address || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria-permisos-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Auditoría de Permisos
          </CardTitle>
          <Button variant="outline" size="sm" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>

        {/* Filtros */}
        <div className="flex gap-4 mt-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por usuario o recurso..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={filterAction} onValueChange={setFilterAction}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Acción" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las acciones</SelectItem>
              <SelectItem value="create">Creación</SelectItem>
              <SelectItem value="update">Modificación</SelectItem>
              <SelectItem value="delete">Eliminación</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterResource} onValueChange={setFilterResource}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              <SelectItem value="role">Roles</SelectItem>
              <SelectItem value="user_permission">Permisos de Usuario</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">
            Cargando historial...
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No se encontraron registros de auditoría
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-1">
                      {getActionIcon(entry.action)}
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={getActionColor(entry.action)}>
                          {getActionLabel(entry.action)}
                        </Badge>
                        <Badge variant="outline">
                          {entry.resource_type === 'role' ? 'Rol' : 'Permiso de Usuario'}
                        </Badge>
                      </div>

                      <div className="text-sm">
                        <span className="font-medium">{entry.user}</span>
                        {' '}
                        {getActionLabel(entry.action).toLowerCase()}
                        {' '}
                        {entry.resource_type === 'role' ? 'el rol' : 'los permisos de'}
                        {' '}
                        <span className="font-medium">{entry.resource_name}</span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(entry.timestamp), "dd 'de' MMMM, yyyy 'a las' HH:mm", { locale: es })}
                        </div>
                        {entry.ip_address && (
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {entry.ip_address}
                          </div>
                        )}
                      </div>

                      {/* Mostrar cambios */}
                      {entry.changes && (
                        <div className="mt-3 p-3 bg-muted/50 rounded text-xs space-y-2">
                          {entry.changes.before && (
                            <div>
                              <span className="font-medium">Antes:</span>
                              <pre className="mt-1 text-xs overflow-x-auto">
                                {JSON.stringify(entry.changes.before, null, 2)}
                              </pre>
                            </div>
                          )}
                          {entry.changes.after && (
                            <div>
                              <span className="font-medium">Después:</span>
                              <pre className="mt-1 text-xs overflow-x-auto">
                                {JSON.stringify(entry.changes.after, null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Paginación simple */}
        {filteredEntries.length > 0 && (
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Mostrando {filteredEntries.length} registro{filteredEntries.length !== 1 ? 's' : ''}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

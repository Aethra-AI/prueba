// 🔐 MÓDULO 2: Tarjetas de estadísticas de permisos
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Users, 
  Key, 
  Activity,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PermissionsStatsCardsProps {
  roles: any[];
  users: any[];
  permissions: any[];
  className?: string;
}

export function PermissionsStatsCards({ 
  roles, 
  users, 
  permissions,
  className 
}: PermissionsStatsCardsProps) {
  
  // Calcular estadísticas
  const totalRoles = roles.length;
  const totalUsers = users.length;
  const totalPermissions = permissions.length;
  
  // Usuarios por rol
  const usersByRole = roles.map(role => ({
    role: role.nombre || role.name,
    count: users.filter(u => u.rol === role.nombre || u.role === role.name).length
  }));
  
  // Rol más común
  const mostCommonRole = usersByRole.reduce((prev, current) => 
    (current.count > prev.count) ? current : prev
  , { role: '', count: 0 });
  
  // Usuarios activos
  const activeUsers = users.filter(u => u.activo === 1 || u.active === true).length;
  const inactiveUsers = totalUsers - activeUsers;
  
  // Porcentaje de usuarios activos
  const activePercentage = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;

  const stats = [
    {
      title: 'Total de Roles',
      value: totalRoles,
      description: `${mostCommonRole.count} usuarios con rol ${mostCommonRole.role}`,
      icon: Shield,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      trend: null
    },
    {
      title: 'Usuarios Activos',
      value: activeUsers,
      description: `${activePercentage}% del total (${inactiveUsers} inactivos)`,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      trend: activePercentage >= 80 ? 'up' : activePercentage >= 50 ? 'stable' : 'down'
    },
    {
      title: 'Permisos Disponibles',
      value: totalPermissions,
      description: 'Permisos configurables en el sistema',
      icon: Key,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      trend: null
    },
    {
      title: 'Actividad del Sistema',
      value: `${totalUsers} usuarios`,
      description: `Gestionando ${totalRoles} roles diferentes`,
      icon: Activity,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      trend: null
    }
  ];

  const getTrendIcon = (trend: string | null) => {
    if (!trend) return null;
    
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'stable':
        return <CheckCircle2 className="h-4 w-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  return (
    <div className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-4", className)}>
      {stats.map((stat, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <div className={cn("p-2 rounded-lg", stat.bgColor)}>
              <stat.icon className={cn("h-4 w-4", stat.color)} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{stat.value}</div>
              {getTrendIcon(stat.trend)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

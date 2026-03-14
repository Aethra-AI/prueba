import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Users
} from 'lucide-react';

interface CalendarStatsProps {
  stats: {
    totalReminders: number;
    pendingReminders: number;
    completedReminders: number;
    upcomingInterviews: number;
    completedInterviews: number;
    totalActivities: number;
    teamMembers: number;
  };
}

export function CalendarStats({ stats }: CalendarStatsProps) {
  const statItems = [
    {
      icon: Calendar,
      label: 'Recordatorios totales',
      value: stats.totalReminders,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      icon: Clock,
      label: 'Entrevistas próximas',
      value: stats.upcomingInterviews,
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    },
    {
      icon: AlertCircle,
      label: 'Pendientes',
      value: stats.pendingReminders,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    },
    {
      icon: CheckCircle2,
      label: 'Completados',
      value: stats.completedReminders + stats.completedInterviews,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      icon: TrendingUp,
      label: 'Actividades del mes',
      value: stats.totalActivities,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      icon: Users,
      label: 'Miembros del equipo',
      value: stats.teamMembers,
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600'
    }
  ];

  const completionRate = stats.totalReminders > 0 
    ? Math.round((stats.completedReminders / stats.totalReminders) * 100)
    : 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {statItems.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${item.color}`}>
                  <IconComponent className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground">{item.label}</div>
                  <div className={`text-xl font-bold ${item.textColor}`}>
                    {item.value}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function CompletionRateCard({ completionRate }: { completionRate: number }) {
  return (
    <Card className="col-span-2 sm:col-span-3 lg:col-span-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Tasa de completación
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
          <Badge 
            variant={completionRate >= 80 ? "default" : completionRate >= 60 ? "secondary" : "destructive"}
            className="text-sm font-semibold"
          >
            {completionRate}%
          </Badge>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">
          {completionRate >= 80 
            ? "¡Excelente rendimiento!" 
            : completionRate >= 60 
            ? "Buen progreso" 
            : "Necesita mejorar"}
        </div>
      </CardContent>
    </Card>
  );
}


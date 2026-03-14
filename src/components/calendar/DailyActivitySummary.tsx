import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Briefcase, 
  Clock, 
  CheckCircle, 
  XCircle, 
  UserPlus,
  TrendingUp,
  Users
} from 'lucide-react';

interface DailyActivitySummaryProps {
  date: string;
  activities: {
    applications: number;
    interviews: number;
    hired: number;
    rejected: number;
    newCandidates: number;
    meetings: number;
  };
}

export function DailyActivitySummary({ date, activities }: DailyActivitySummaryProps) {
  const totalActivities = Object.values(activities).reduce((sum, count) => sum + count, 0);

  const activityItems = [
    {
      icon: Briefcase,
      label: 'Postulaciones',
      count: activities.applications,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      icon: Clock,
      label: 'Entrevistas',
      count: activities.interviews,
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    },
    {
      icon: CheckCircle,
      label: 'Contratados',
      count: activities.hired,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      icon: XCircle,
      label: 'Rechazados',
      count: activities.rejected,
      color: 'bg-red-500',
      textColor: 'text-red-600'
    },
    {
      icon: UserPlus,
      label: 'Nuevos candidatos',
      count: activities.newCandidates,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      icon: Users,
      label: 'Reuniones',
      count: activities.meetings,
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600'
    }
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Resumen del día</span>
          <Badge variant="secondary" className="text-sm">
            {new Date(date).toLocaleDateString('es-ES', {
              weekday: 'long',
              day: 'numeric',
              month: 'long'
            })}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {totalActivities === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            No hay actividades registradas para este día
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {activityItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors"
                >
                  <div className={`p-2 rounded-full ${item.color}`}>
                    <IconComponent className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{item.label}</div>
                    <div className={`text-lg font-bold ${item.textColor}`}>
                      {item.count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {totalActivities > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total de actividades:</span>
              <Badge variant="outline" className="font-semibold">
                {totalActivities}
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


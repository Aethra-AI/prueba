import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageSquare, 
  Phone, 
  Mail, 
  Calendar, 
  UserPlus, 
  Bot, 
  AlertCircle,
  Briefcase,
  Building,
  DollarSign,
  FileCheck,
  Edit
} from "lucide-react";
import { useActivities } from "@/hooks/useApiQueries";
import { isValidDate } from "@/lib/date";
import { Skeleton } from "@/components/ui/skeleton";

// Función para mapear actividades del backend a UI
const mapActivityToUI = (activity: any, index: number) => {
  const iconMap: Record<string, any> = {
    postulacion_creada: UserPlus,
    estado_postulacion_cambio: Edit,
    contratacion: FileCheck,
    candidato_creado: UserPlus,
    vacante_creada: Briefcase,
    cliente_agregado: Building,
    pago_registrado: DollarSign,
    entrevista_agendada: Calendar,
    whatsapp: MessageSquare,
    bot: Bot,
    call: Phone,
    email: Mail,
    default: AlertCircle
  };

  const statusMap: Record<string, string> = {
    postulacion_creada: "new",
    estado_postulacion_cambio: "automated",
    contratacion: "urgent",
    candidato_creado: "new",
    vacante_creada: "scheduled",
    cliente_agregado: "new",
    pago_registrado: "urgent",
    entrevista_agendada: "scheduled",
    default: "new"
  };

  const IconComponent = iconMap[activity.activity_type] || iconMap.default;
  const status = statusMap[activity.activity_type] || statusMap.default;

  // Generar título y descripción basados en el tipo de actividad y description
  let title = "Actividad";
  let description = "Sin descripción";

  if (typeof activity.description === 'object' && activity.description !== null) {
    const desc = activity.description;
    
    switch (activity.activity_type) {
      case 'postulacion_creada':
        title = `Nueva postulación: ${desc.candidato || 'Candidato'}`;
        description = `Postulado/a para ${desc.cargo || 'cargo'} en ${desc.ciudad || 'ciudad'}`;
        break;
      case 'estado_postulacion_cambio':
        title = `Cambio de estado: ${desc.candidato || 'Candidato'}`;
        description = `De "${desc.estado_anterior}" a "${desc.estado_nuevo}"`;
        break;
      case 'contratacion':
        title = `¡Contratación! ${desc.candidato || 'Candidato'}`;
        description = `Contratado/a para ${desc.cargo || 'cargo'}`;
        break;
      case 'candidato_creado':
        title = `Nuevo candidato: ${desc.nombre || 'Sin nombre'}`;
        description = `${desc.email || 'Sin email'}${desc.cargo_solicitado ? ` - ${desc.cargo_solicitado}` : ''}`;
        break;
      case 'vacante_creada':
        title = `Nueva vacante: ${desc.cargo || 'Cargo'}`;
        description = `${desc.empresa || 'Empresa'} en ${desc.ciudad || 'ciudad'}`;
        break;
      case 'cliente_agregado':
        title = `Nuevo cliente: ${desc.empresa || 'Empresa'}`;
        description = `Contacto: ${desc.contacto || 'Sin contacto'}`;
        break;
      case 'pago_registrado':
        title = `Pago registrado: ${desc.candidato || 'Candidato'}`;
        description = `Monto: L. ${desc.monto?.toLocaleString() || '0'}`;
        break;
      case 'entrevista_agendada':
        title = `Entrevista: ${desc.candidato || 'Candidato'}`;
        description = `${desc.cargo || 'Cargo'} - ${desc.empresa || 'Empresa'}`;
        break;
      default:
        title = activity.activity_type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
        description = typeof activity.description === 'string' ? activity.description : JSON.stringify(desc);
    }
  } else if (typeof activity.description === 'string') {
    description = activity.description;
  }

  return {
    id: activity.id || index,
    type: activity.activity_type || "default",
    icon: IconComponent,
    title,
    description,
    time: activity.created_at ? formatTimeAgo(activity.created_at) : "Hace un momento",
    user: activity.user_name || null,
    status,
  };
};

// Función para formatear tiempo relativo
const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  if (!isValidDate(date)) return "Hace un momento";
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
  if (diffInMinutes < 1) return "Hace un momento";
  if (diffInMinutes < 60) return `Hace ${diffInMinutes} minutos`;
  if (diffInMinutes < 1440) return `Hace ${Math.floor(diffInMinutes / 60)} horas`;
  return `Hace ${Math.floor(diffInMinutes / 1440)} días`;
};

const statusColors = {
  urgent: "bg-destructive text-destructive-foreground",
  new: "bg-success text-success-foreground",
  automated: "bg-accent text-accent-foreground",
  scheduled: "bg-warning text-warning-foreground",
  sent: "bg-muted text-muted-foreground",
};

export function RecentActivity() {
  const { data: activitiesData, isLoading, error } = useActivities({ limit: 10 });

  if (isLoading) {
    return (
      <Card className="bg-gradient-card border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            Actividad Reciente
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="flex items-start gap-4 p-3 rounded-lg">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-gradient-card border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            Actividad Reciente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 text-destructive">
            <AlertCircle className="w-5 h-5" />
            <p>Error al cargar la actividad reciente</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          Actividad Reciente
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(() => {
          // Mapear actividades reales del backend
          const activities = activitiesData?.data || [];
          const mappedActivities = activities.slice(0, 5).map(mapActivityToUI);
          
          if (mappedActivities.length === 0) {
            return (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay actividades recientes</p>
              </div>
            );
          }
          
          return mappedActivities.map((activity, index) => {
            const Icon = activity.icon;
            
            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                className="flex items-start gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer group"
              >
                <div className="relative">
                  {activity.user ? (
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {activity.user.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-card rounded-full flex items-center justify-center">
                    <Icon className="w-2.5 h-2.5 text-muted-foreground" />
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                      {activity.title}
                    </p>
                    <p className="text-xs text-muted-foreground shrink-0">
                      {activity.time}
                    </p>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {activity.description}
                  </p>
                  
                  {activity.user && (
                    <p className="text-xs text-muted-foreground mt-1">
                      por {activity.user}
                    </p>
                  )}
                  
                  <Badge
                    variant="secondary"
                    className={`mt-2 text-xs ${statusColors[activity.status as keyof typeof statusColors]}`}
                  >
                    {activity.type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                  </Badge>
                </div>
              </motion.div>
            );
          });
        })()}
      </CardContent>
    </Card>
  );
}
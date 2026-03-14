import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useResponsive } from "@/hooks/useResponsive";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  CheckCircle,
  Calendar,
  Briefcase,
  User,
  Building,
  Mail,
  Phone,
  Clock,
  AlertCircle,
  MapPin,
  DollarSign,
  FileText,
  Video,
  UserCheck,
  Edit2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getApiUrl } from "@/config/environment";
import { APPLICATION_STATUSES } from "@/lib/constants";

interface ApplicationDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: {
    id_postulacion: number;
    id_afiliado: number;
    id_vacante: number;
    nombre_completo: string;
    cargo_solicitado: string;
    empresa: string;
    email?: string;
    telefono?: string;
    ciudad?: string;
    fecha_aplicacion: string;
    estado: string;
    comentarios?: string;
  };
}

interface TimelineEvent {
  type: 'created' | 'status_change' | 'interview' | 'hired' | 'comment';
  title: string;
  date: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  user?: string;
  oldStatus?: string;
  newStatus?: string;
}

interface StatusChange {
  fecha: string;
  estado_anterior: string;
  estado_nuevo: string;
  usuario_nombre?: string;
}

export function ApplicationDetailsModal({ isOpen, onClose, application }: ApplicationDetailsModalProps) {
  const { isMobile } = useResponsive();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [vacancyDetails, setVacancyDetails] = useState<any>(null);
  const [candidateDetails, setCandidateDetails] = useState<any>(null);
  const [statusHistory, setStatusHistory] = useState<StatusChange[]>([]);

  useEffect(() => {
    if (isOpen && application) {
      fetchApplicationDetails();
    }
  }, [isOpen, application]);

  const fetchApplicationDetails = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();

      // Cargar entrevistas relacionadas
      const interviewsResponse = await fetch(
        `${apiUrl}/api/interviews?id_postulacion=${application.id_postulacion}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let interviewsData: any[] = [];
      if (interviewsResponse.ok) {
        const data = await interviewsResponse.json();
        interviewsData = Array.isArray(data) ? data : [];
        setInterviews(interviewsData);
      }

      // Cargar detalles de la vacante
      try {
        const vacancyResponse = await fetch(
          `${apiUrl}/api/vacancies/${application.id_vacante}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (vacancyResponse.ok) {
          const vacancyData = await vacancyResponse.json();
          setVacancyDetails(vacancyData);
        }
      } catch (err) {
        console.warn("No se pudo cargar detalles de la vacante:", err);
      }

      // Cargar perfil del candidato
      try {
        const candidateResponse = await fetch(
          `${apiUrl}/api/candidates/${application.id_afiliado}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (candidateResponse.ok) {
          const candidateData = await candidateResponse.json();
          setCandidateDetails(candidateData);
        }
      } catch (err) {
        console.warn("No se pudo cargar detalles del candidato:", err);
      }

      // Construir timeline
      const events: TimelineEvent[] = [];

      // 1. Creación de la postulación
      events.push({
        type: 'created',
        title: 'Postulación Creada',
        date: new Date(application.fecha_aplicacion).toLocaleString('es-ES', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        description: `Se postuló ${application.nombre_completo} a ${application.cargo_solicitado} en ${application.empresa}`,
        icon: <FileText className="w-5 h-5" />,
        color: 'bg-blue-500',
      });

      // 2. Cambios de estado (simulados por ahora, ya que no tenemos historial en BD)
      // En un futuro se puede agregar una tabla de historial de cambios
      if (application.estado !== 'Recibida' && application.estado !== 'Pendiente') {
        const statusInfo = APPLICATION_STATUSES.find(s => s.value === application.estado);
        events.push({
          type: 'status_change',
          title: 'Cambio de Estado',
          date: new Date(application.fecha_aplicacion).toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }),
          description: `Estado actualizado a: ${statusInfo?.label || application.estado}`,
          icon: <Edit2 className="w-5 h-5" />,
          color: 'bg-orange-500',
        });
      }

      // 3. Entrevistas programadas
      interviewsData.forEach((interview, index) => {
        const fechaEntrevista = interview.fecha_hora || interview.interview_date;
        
        events.push({
          type: 'interview',
          title: `Entrevista ${interviewsData.length > 1 ? `#${index + 1}` : 'Programada'}`,
          date: new Date(fechaEntrevista).toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          description: `Entrevista con ${interview.entrevistador}${interview.observaciones ? ` - ${interview.observaciones}` : ''}`,
          icon: <Video className="w-5 h-5" />,
          color: 'bg-purple-500',
          user: interview.entrevistador,
        });
      });

      // 4. Si fue contratado
      if (application.estado === 'Contratado') {
        events.push({
          type: 'hired',
          title: 'Candidato Contratado',
          date: new Date().toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }),
          description: `${application.nombre_completo} fue contratado para ${application.cargo_solicitado}`,
          icon: <UserCheck className="w-5 h-5" />,
          color: 'bg-green-500',
        });
      }

      // Ordenar eventos por fecha
      events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setTimeline(events);
    } catch (error) {
      console.error("Error fetching application details:", error);
      setError("No se pudo cargar el historial de la postulación");
    } finally {
      setIsLoading(false);
    }
  };

  const currentStatus = APPLICATION_STATUSES.find(s => s.value === application.estado) || APPLICATION_STATUSES[0];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn("max-w-4xl max-h-[90vh] overflow-y-auto", isMobile && "max-w-[95vw]")}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary" />
            Detalles de Postulación
          </DialogTitle>
          <DialogDescription>
            Historial completo del proceso de postulación
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información del Candidato */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <User className="w-8 h-8 text-primary" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-semibold text-foreground mb-1">
                    {application.nombre_completo}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    ID Candidato: {application.id_afiliado} • ID Postulación: {application.id_postulacion}
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">{application.cargo_solicitado}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <Building className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">{application.empresa}</span>
                    </div>
                    
                    {application.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">{application.email}</span>
                      </div>
                    )}
                    
                    {application.telefono && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{application.telefono}</span>
                      </div>
                    )}

                    {application.ciudad && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>{application.ciudad}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>Postulado: {new Date(application.fecha_aplicacion).toLocaleDateString('es-ES')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Estado Actual y Comentarios */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Estado Actual</span>
                </div>
                <Badge className={cn("text-base px-3 py-1", currentStatus.color)}>
                  {currentStatus.label}
                </Badge>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Video className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Entrevistas</span>
                </div>
                <p className="text-2xl font-bold">
                  {interviews.length}
                </p>
                <p className="text-xs text-muted-foreground">
                  {interviews.length === 0 ? 'Sin entrevistas' : interviews.length === 1 ? 'entrevista programada' : 'entrevistas programadas'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Comentarios */}
          {application.comentarios && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Comentarios</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {application.comentarios}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Información de la Vacante */}
          {vacancyDetails && (
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Detalles de la Vacante
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {vacancyDetails.salario && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <span>Salario: L. {(vacancyDetails.salario || 0).toLocaleString()}</span>
                    </div>
                  )}
                  {vacancyDetails.estado && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-muted-foreground" />
                      <span>Estado: {vacancyDetails.estado}</span>
                    </div>
                  )}
                  {vacancyDetails.fecha_apertura && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>Abierta: {new Date(vacancyDetails.fecha_apertura).toLocaleDateString('es-ES')}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Línea de Tiempo
            </h3>
            
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="w-12 h-12 rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : (
              <div className="relative">
                {/* Línea vertical */}
                <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-border" />
                
                <div className="space-y-6">
                  {timeline.map((event, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative flex gap-4"
                    >
                      {/* Icono */}
                      <div
                        className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center text-white flex-shrink-0 z-10",
                          event.color
                        )}
                      >
                        {event.icon}
                      </div>
                      
                      {/* Contenido */}
                      <div className="flex-1 pb-6">
                        <Card className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h4 className="font-semibold text-foreground">{event.title}</h4>
                              <Badge variant="outline" className="text-xs whitespace-nowrap">
                                <Calendar className="w-3 h-3 mr-1" />
                                {event.date}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{event.description}</p>
                            {event.user && (
                              <p className="text-xs text-muted-foreground mt-2">
                                Por: {event.user}
                              </p>
                            )}
                            {event.oldStatus && event.newStatus && (
                              <div className="flex items-center gap-2 mt-2 text-xs">
                                <Badge variant="outline">{event.oldStatus}</Badge>
                                <span>→</span>
                                <Badge variant="outline">{event.newStatus}</Badge>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Entrevistas Programadas */}
          {interviews.length > 0 && (
            <Card className="border-purple-200 bg-purple-50/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Video className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-purple-900 mb-2">
                      {interviews.length} Entrevista{interviews.length !== 1 ? 's' : ''} Programada{interviews.length !== 1 ? 's' : ''}
                    </h4>
                    <div className="space-y-2">
                      {interviews.map((interview, idx) => (
                        <div key={idx} className="text-sm text-purple-800">
                          • {new Date(interview.fecha_hora).toLocaleString('es-ES')} con {interview.entrevistador}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Estado de la Postulación */}
          {application.estado === 'Rechazado' && (
            <Card className="border-red-200 bg-red-50/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-900 mb-1">Postulación Rechazada</h4>
                    <p className="text-sm text-red-700">
                      Esta postulación no continuó en el proceso de selección.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {application.estado === 'Contratado' && (
            <Card className="border-green-200 bg-green-50/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-900 mb-1">Candidato Contratado</h4>
                    <p className="text-sm text-green-700">
                      ¡Felicidades! El candidato fue contratado exitosamente.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Botones de Acción */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

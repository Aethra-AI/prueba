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
  Calendar,
  Briefcase,
  User,
  Building,
  Mail,
  Phone,
  Clock,
  AlertCircle,
  MapPin,
  Video,
  FileText,
  CheckCircle,
  XCircle,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getApiUrl } from "@/config/environment";
import { INTERVIEW_STATUSES, INTERVIEW_TYPES } from "@/lib/constants";

interface InterviewDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  interview: {
    id_entrevista?: number;
    id?: number;
    id_postulacion?: number;
    id_afiliado?: number;
    nombre_completo?: string;
    candidate_name?: string;
    cargo_solicitado?: string;
    vacancy_title?: string;
    empresa?: string;
    fecha_hora: string;
    interview_date?: string;
    interview_time?: string;
    entrevistador: string;
    interviewer?: string;
    tipo?: string;
    observaciones?: string;
    notes?: string;
    resultado?: string;
    status?: string;
  };
}

interface TimelineEvent {
  title: string;
  date: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

export function InterviewDetailsModal({ isOpen, onClose, interview }: InterviewDetailsModalProps) {
  const { isMobile } = useResponsive();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [applicationData, setApplicationData] = useState<any>(null);
  const [candidateData, setCandidateData] = useState<any>(null);
  const [vacancyData, setVacancyData] = useState<any>(null);

  // Normalizar datos de la entrevista
  const interviewId = interview.id_entrevista || interview.id;
  const interviewDate = interview.fecha_hora || interview.interview_date;
  const interviewTime = interview.interview_time;
  const interviewer = interview.entrevistador || interview.interviewer;
  const notes = interview.observaciones || interview.notes;
  const tipo = interview.tipo || 'presencial';
  const candidateName = interview.nombre_completo || interview.candidate_name;
  const vacancyTitle = interview.cargo_solicitado || interview.vacancy_title;

  useEffect(() => {
    if (isOpen && interview) {
      fetchInterviewDetails();
    }
  }, [isOpen, interview]);

  const fetchInterviewDetails = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = sessionStorage.getItem("auth_token");
      const apiUrl = getApiUrl();

      // Cargar detalles de la postulación si tenemos id_postulacion
      if (interview.id_postulacion) {
        try {
          const applicationsResponse = await fetch(
            `${apiUrl}/api/applications?id_postulacion=${interview.id_postulacion}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (applicationsResponse.ok) {
            const applicationsData = await applicationsResponse.json();
            const application = Array.isArray(applicationsData) && applicationsData.length > 0 
              ? applicationsData[0] 
              : null;
            setApplicationData(application);

            // Si tenemos la aplicación, cargar datos del candidato
            if (application && application.id_afiliado) {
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
                  setCandidateData(candidateData);
                }
              } catch (err) {
                console.warn("No se pudo cargar detalles del candidato:", err);
              }
            }

            // Cargar detalles de la vacante
            if (application && application.id_vacante) {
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
                  setVacancyData(vacancyData);
                }
              } catch (err) {
                console.warn("No se pudo cargar detalles de la vacante:", err);
              }
            }
          }
        } catch (err) {
          console.warn("No se pudo cargar la postulación:", err);
        }
      }

      // Construir timeline
      const events: TimelineEvent[] = [];

      // 1. Postulación (si hay datos)
      if (applicationData) {
        events.push({
          title: 'Postulación Recibida',
          date: new Date(applicationData.fecha_aplicacion).toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          description: `${candidateName || 'El candidato'} se postuló a ${vacancyTitle || 'la vacante'}`,
          icon: <FileText className="w-5 h-5" />,
          color: 'bg-blue-500',
        });
      }

      // 2. Entrevista programada
      events.push({
        title: 'Entrevista Programada',
        date: new Date(interviewDate).toLocaleString('es-ES', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        description: `Entrevista ${tipo} programada con ${interviewer}`,
        icon: <Video className="w-5 h-5" />,
        color: 'bg-purple-500',
      });

      // 3. Resultado (si existe)
      if (interview.resultado || interview.status) {
        const resultado = interview.resultado || interview.status;
        const isCompleted = resultado === 'Completada' || resultado === 'completed';
        
        events.push({
          title: isCompleted ? 'Entrevista Completada' : 'Estado de Entrevista',
          date: new Date().toLocaleString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }),
          description: `Estado: ${resultado}`,
          icon: isCompleted ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />,
          color: isCompleted ? 'bg-green-500' : 'bg-orange-500',
        });
      }

      setTimeline(events);
    } catch (error) {
      console.error("Error fetching interview details:", error);
      setError("No se pudo cargar el historial de la entrevista");
    } finally {
      setIsLoading(false);
    }
  };

  const interviewStatus = INTERVIEW_STATUSES.find(s => s.value === (interview.status || interview.resultado)) || INTERVIEW_STATUSES[0];
  const interviewType = INTERVIEW_TYPES.find(t => t.value === tipo) || INTERVIEW_TYPES[0];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn("max-w-4xl max-h-[90vh] overflow-y-auto", isMobile && "max-w-[95vw]")}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="w-5 h-5 text-purple-600" />
            Detalles de Entrevista
          </DialogTitle>
          <DialogDescription>
            Información completa de la entrevista y postulación relacionada
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información del Candidato */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-8 h-8 text-purple-600" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-semibold text-foreground mb-1">
                    {candidateName || 'Candidato'}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {interview.id_afiliado && `ID Candidato: ${interview.id_afiliado}`}
                    {interviewId && ` • ID Entrevista: ${interviewId}`}
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">{vacancyTitle || 'Vacante'}</span>
                    </div>
                    
                    {interview.empresa && (
                      <div className="flex items-center gap-2 text-sm">
                        <Building className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">{interview.empresa}</span>
                      </div>
                    )}

                    {candidateData?.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="truncate">{candidateData.email}</span>
                      </div>
                    )}
                    
                    {candidateData?.telefono && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{candidateData.telefono}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detalles de la Entrevista */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Fecha</span>
                </div>
                <p className="font-semibold">
                  {new Date(interviewDate).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Hora</span>
                </div>
                <p className="font-semibold">
                  {new Date(interviewDate).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Video className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Tipo</span>
                </div>
                <Badge variant="outline" className="text-sm">
                  {interviewType.label}
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Estado</span>
                </div>
                <Badge className={cn("text-sm", interviewStatus.color)}>
                  {interviewStatus.label}
                </Badge>
              </CardContent>
            </Card>
          </div>

          {/* Entrevistador */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Entrevistador</span>
                  <p className="font-semibold text-lg">{interviewer}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notas/Observaciones */}
          {notes && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Notas y Observaciones</span>
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {notes}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Información de la Postulación */}
          {applicationData && (
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Detalles de la Postulación
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>Postulado: {new Date(applicationData.fecha_aplicacion).toLocaleDateString('es-ES')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-muted-foreground" />
                    <span>Estado: {applicationData.estado}</span>
                  </div>
                  {applicationData.comentarios && (
                    <div className="col-span-2 flex items-start gap-2 mt-2 p-2 bg-muted rounded">
                      <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
                      <span className="text-xs">{applicationData.comentarios}</span>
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
                {[1, 2].map((i) => (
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
                {timeline.length > 1 && (
                  <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-border" />
                )}
                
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
                          </CardContent>
                        </Card>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Información de la Vacante */}
          {vacancyData && (
            <Card className="border-blue-200 bg-blue-50/50">
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2 text-blue-900">
                  <Briefcase className="w-4 h-4" />
                  Información de la Vacante
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-blue-800">
                  {vacancyData.ciudad && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>Ubicación: {vacancyData.ciudad}</span>
                    </div>
                  )}
                  {vacancyData.salario && (
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">💰 Salario: L. {(vacancyData.salario || 0).toLocaleString()}</span>
                    </div>
                  )}
                  {vacancyData.estado && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>Estado Vacante: {vacancyData.estado}</span>
                    </div>
                  )}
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
